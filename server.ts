import express from "express";
import path from "path";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import { createServer as createViteServer } from "vite";
import crypto from "crypto";
import { getInitialIndianMenu } from "./src/indianMenu.js";

const PORT = 3000;
const JWT_SECRET = "gourmetsync_jwt_secret_key_2026_prod";

// =========================================================================
// MODULAR PAYMENT GATEWAY ARCHITECTURE (DEVELOPMENT MOCK PAYMENTS)
// =========================================================================
// This architecture isolates the gateway details. In development, we use
// the MockDevelopmentPaymentGateway. To switch to Razorpay later, you can
// implement/enable the RazorpayPaymentGateway and swap activePaymentGateway.

interface CreateOrderArgs {
  invoiceId: string;
  amount: number; // In INR
}

interface CreateOrderResponse {
  orderId: string;
  amount: number; // minor unit (e.g. paise)
  currency: string;
  isMock: boolean;
  gatewayName: string;
}

interface VerifyPaymentArgs {
  orderId: string;
  paymentId: string;
  signature: string;
}

interface IPaymentGateway {
  name: string;
  createOrder(args: CreateOrderArgs): Promise<CreateOrderResponse>;
  verifySignature(args: VerifyPaymentArgs): boolean;
}

class MockDevelopmentPaymentGateway implements IPaymentGateway {
  name = "Mock Development Gateway";

  async createOrder(args: CreateOrderArgs): Promise<CreateOrderResponse> {
    const orderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return {
      orderId,
      amount: args.amount * 100, // paise
      currency: "INR",
      isMock: true,
      gatewayName: this.name
    };
  }

  verifySignature(args: VerifyPaymentArgs): boolean {
    // Standard mock signature verification: succeeds if paymentId and orderId are non-empty
    return !!args.orderId && !!args.paymentId;
  }
}

class RazorpayPaymentGateway implements IPaymentGateway {
  name = "Razorpay Gateway";
  private keyId = process.env.RAZORPAY_KEY_ID || "";
  private secret = process.env.RAZORPAY_SECRET || "";

  async createOrder(args: CreateOrderArgs): Promise<CreateOrderResponse> {
    if (!this.keyId || !this.secret) {
      throw new Error("Razorpay API credentials missing. Please set them in your environment variables.");
    }
    const basicAuth = Buffer.from(`${this.keyId}:${this.secret}`).toString('base64');
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${basicAuth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: args.amount * 100, // paise
        currency: "INR",
        receipt: `rcpt_${args.invoiceId}`
      })
    });
    const orderData = await response.json();
    if (!orderData || !orderData.id) {
      throw new Error(`Razorpay order creation failed: ${JSON.stringify(orderData)}`);
    }
    return {
      orderId: orderData.id,
      amount: orderData.amount,
      currency: "INR",
      isMock: false,
      gatewayName: this.name
    };
  }

  verifySignature(args: VerifyPaymentArgs): boolean {
    if (!this.secret) return false;
    try {
      const text = `${args.orderId}|${args.paymentId}`;
      const expectedSignature = crypto
        .createHmac("sha256", this.secret)
        .update(text)
        .digest("hex");
      return expectedSignature === args.signature;
    } catch (err) {
      console.error("Razorpay cryptographic verification error:", err);
      return false;
    }
  }
}

// Active gateway provider definition.
// To use Razorpay, swap this to: new RazorpayPaymentGateway()
const activePaymentGateway: IPaymentGateway = new MockDevelopmentPaymentGateway();


// Initializing in-memory mock databases for our production simulation
let DISH_CATALOG: any[] = [];
let TABLES: any[] = [];
let ORDERS: any[] = [];
let KITCHENS: any[] = [];
let RESTAURANTS: any[] = [];
let MANAGERS: any[] = [];
let SUBSCRIPTIONS: any[] = [];
let INVOICES: any[] = [];

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  
  // Attach WebSocket server on the same HTTP instance
  const wss = new WebSocketServer({ server });
  
  // Simple Room registry for live state sync
  const clients = new Map<WebSocket, { role: string; orderId?: string; tableNumber?: string }>();

  wss.on("connection", (ws) => {
    ws.on("message", (messageStr) => {
      try {
        const payload = JSON.parse(messageStr.toString());
        if (payload.type === "register") {
          clients.set(ws, {
            role: payload.role,
            orderId: payload.orderId,
            tableNumber: payload.tableNumber
          });
          // Send back a welcome confirmation
          ws.send(JSON.stringify({ type: "registered", success: true }));
        }
      } catch (e) {
        console.error("Error parsing registration socket:", e);
      }
    });

    ws.on("close", () => {
      clients.delete(ws);
    });

    ws.on("error", () => {
      clients.delete(ws);
    });
  });

  // Broadcast function to notify correct clients instantly
  function broadcast(event: any) {
    const dataStr = JSON.stringify(event);
    clients.forEach((clientInfo: any, ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        // Ensure restaurant isolation for WebSocket broadcast
        if (event.restaurantId && clientInfo.restaurantId && event.restaurantId !== clientInfo.restaurantId) {
          // If the client's restaurant does not match the event's restaurant, do NOT broadcast to them!
          // Exception: Super admins ("admin" role) can receive everything.
          if (clientInfo.role !== "admin") {
            return;
          }
        }

        // Send updates based on the target room or role
        if (event.type === "ORDER_STATUS_UPDATED" && clientInfo.role === "guest" && clientInfo.orderId === event.orderId) {
          ws.send(dataStr);
        } else if (clientInfo.role === "kitchen" || clientInfo.role === "manager" || clientInfo.role === "admin") {
          ws.send(dataStr);
        }
      }
    });
  }

  // Body Parsing Middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // JWT Helper authorization middleware
  function authenticateToken(req: any, res: any, next: any) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: "Access token missing" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: "Access token invalid or expired" });
      req.user = user;
      next();
    });
  }

  // =========================================================================
  // API AUTHENTICATION ENDPOINTS
  // =========================================================================
  app.post("/api/auth/register", (req, res) => {
    const { restaurantName, ownerName, email, password, phone, address, city, state, gstNumber, kitchenEmail, kitchenPassword, slug } = req.body;

    if (!restaurantName || !ownerName || !email || !password || !phone || !address || !city || !state || !slug) {
      return res.status(400).json({ error: "Please provide all required fields, including the Restaurant URL / Slug." });
    }

    // Slug validation
    const isValidSlug = /^[a-z0-9-]+$/.test(slug) && !slug.includes(" ");
    if (!isValidSlug) {
      return res.status(400).json({ error: "Slug must contain only lowercase letters, numbers, and hyphens without spaces." });
    }

    const duplicateSlug = RESTAURANTS.find(r => r.slug === slug);
    if (duplicateSlug) {
      return res.status(400).json({ error: "This Restaurant URL / Slug is already in use. Please choose another." });
    }

    const emailLower = email.toLowerCase().trim();
    const existing = MANAGERS.find(m => m.email.toLowerCase().trim() === emailLower);
    if (existing) {
      return res.status(400).json({ error: "A manager with this email already exists." });
    }

    const restaurantId = `${slug}-${Date.now().toString().slice(-4)}`;

    const kEmail = kitchenEmail ? kitchenEmail.toLowerCase().trim() : `kitchen@${slug}.com`;
    const kPassword = kitchenPassword || `kitchen123`;

    const existingK = KITCHENS.find(k => k.email.toLowerCase().trim() === kEmail);
    if (existingK) {
      return res.status(400).json({ error: "A kitchen station with this email already exists." });
    }

    // Create the pending restaurant
    const newRest = {
      id: restaurantId,
      slug: slug,
      name: restaurantName,
      plan: 'Starter',
      status: 'Pending Approval',
      tablesCount: 8,
      location: city,
      ownerName,
      email: emailLower,
      phone,
      address,
      city,
      state,
      gstNumber: gstNumber || '',
      createdAt: new Date().toISOString().split('T')[0]
    };

    // Create the pending manager
    const newMgr = {
      id: `mgr-${Date.now()}`,
      name: ownerName,
      email: emailLower,
      password: password,
      restaurantId: restaurantId,
      status: 'Pending Approval',
      phone: phone
    };

    // Create the kitchen station
    KITCHENS.push({
      id: `ktc-${Date.now()}`,
      email: kEmail,
      password: kPassword,
      restaurantId: restaurantId
    });

    // Create default tables for the newly registered restaurant (5 tables for Starter Plan)
    for (let i = 1; i <= 5; i++) {
      TABLES.push({
        id: `T${String(i).padStart(2, '0')}-${restaurantId}`,
        name: `T${i}`,
        status: 'available',
        capacity: i % 2 === 0 ? 4 : 2,
        restaurantId: restaurantId
      });
    }

    // Seed the newly registered restaurant with the real production-ready Indian menu (103 dishes)
    const indianDishes = getInitialIndianMenu(restaurantId);
    DISH_CATALOG.push(...indianDishes);

    // Create default pending subscription
    const newSub = {
      id: `sub-${restaurantId}`,
      restaurantId: restaurantId,
      restaurantName: restaurantName,
      managerName: ownerName,
      plan: 'Starter',
      billing: 'Monthly',
      amount: 999,
      status: 'Pending',
      startDate: '',
      expiryDate: '',
      paymentDate: ''
    };

    // Create default pending invoice
    const newInv = {
      id: `inv-${restaurantId}-1001`,
      restaurantId: restaurantId,
      restaurantName: restaurantName,
      managerName: ownerName,
      plan: 'Starter',
      billing: 'Monthly',
      amount: 999,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    RESTAURANTS.push(newRest);
    MANAGERS.push(newMgr);
    SUBSCRIPTIONS.push(newSub);
    INVOICES.push(newInv);

    // Broadcast instant update to Admin Dashboard WebSocket listeners
    broadcast({ type: "NEW_REGISTRATION_REQUEST" });

    res.status(201).json({ success: true, message: "Registration submitted successfully! Pending approval from Super Admin." });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password, role } = req.body;
    const emailLower = email ? email.toLowerCase().trim() : '';

    if (role === "kitchen") {
      const kitchen = KITCHENS.find(k => k.email.toLowerCase().trim() === emailLower && k.password === password);
      if (kitchen) {
        const token = jwt.sign({ email: emailLower, role: "kitchen", restaurantId: kitchen.restaurantId }, JWT_SECRET, { expiresIn: '12h' });
        return res.json({ token, role: "kitchen", name: "Kitchen Station", restaurantId: kitchen.restaurantId });
      }
    }
    
    if (role === "manager") {
      const manager = MANAGERS.find(m => m.email.toLowerCase().trim() === emailLower && m.password === password);
      if (manager) {
        if (manager.status === 'Pending Approval') {
          return res.status(403).json({ error: "Your restaurant registration is pending approval from the Super Admin." });
        }
        if (manager.status === 'Rejected') {
          return res.status(403).json({ error: "Your restaurant registration has been rejected." });
        }
        const token = jwt.sign({ email: emailLower, role: "manager", restaurantId: manager.restaurantId, name: manager.name }, JWT_SECRET, { expiresIn: '12h' });
        return res.json({ token, role: "manager", name: manager.name, restaurantId: manager.restaurantId });
      }
    }

    if (role === "admin" && emailLower === "admin@gmail.com" && password === "yash2821gh") {
      const token = jwt.sign({ email: emailLower, role: "admin" }, JWT_SECRET, { expiresIn: '12h' });
      return res.json({ token, role: "admin", name: "OrderMint Platform Owner" });
    }

    return res.status(401).json({ error: "Invalid email, password, or role selection." });
  });

  // =========================================================================
  // DISH / MENU ENDPOINTS
  // =========================================================================
  app.get("/api/menu", (req, res) => {
    const { restaurantId } = req.query;
    const authHeader = req.headers['authorization'];
    let queryId = restaurantId;

    if (!queryId && authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded: any = jwt.verify(token, JWT_SECRET);
        if (decoded && decoded.restaurantId) {
          queryId = decoded.restaurantId;
        }
      } catch(e) {}
    }

    if (queryId) {
      return res.json(DISH_CATALOG.filter(d => d.restaurantId === queryId));
    }
    res.json(DISH_CATALOG);
  });

  app.post("/api/menu", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    const rId = req.user.role === 'admin' ? (req.body.restaurantId || 'lebistro') : req.user.restaurantId;
    const newDish = {
      id: `dish-${Date.now()}`,
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      image: req.body.image || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAQ62wCwfyoeAJLPMaio2A8hc5T6Gu6sQ9RjdaKvLvxbBbkua9dLkoZVXoQFrhlROFp0pG89oBmDar29OUk1Vv3KmWhvfzi7jkPYSriDIzK5N9iu2hFll44MWy8Eg2dKcDguPMAQfATXdT9ReRCZQGdVhFe1xqYFnT4rIx-g8iC-GA6sxG_2BGbvhpDR-MzC4W8_C77yylS2FPykol4Ru2-SLUFNveyobOTwWhlUdoL16adPrpYRJhKa8QQm_a9P6YcNtjTAY_4ZSeq',
      rating: 5.0,
      category: req.body.category || 'Mains',
      isVeg: req.body.isVeg ?? true,
      isBestseller: req.body.isBestseller ?? false,
      restaurantId: rId
    };
    DISH_CATALOG.push(newDish);
    broadcast({ type: "MENU_UPDATED", menu: DISH_CATALOG.filter(d => d.restaurantId === rId), restaurantId: rId });
    res.status(201).json(newDish);
  });

  app.put("/api/menu/:id", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    const idx = DISH_CATALOG.findIndex(d => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Dish not found" });

    const rId = DISH_CATALOG[idx].restaurantId;
    if (req.user.role !== 'admin' && rId !== req.user.restaurantId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    DISH_CATALOG[idx] = {
      ...DISH_CATALOG[idx],
      name: req.body.name ?? DISH_CATALOG[idx].name,
      description: req.body.description ?? DISH_CATALOG[idx].description,
      price: req.body.price !== undefined ? Number(req.body.price) : DISH_CATALOG[idx].price,
      image: req.body.image ?? DISH_CATALOG[idx].image,
      category: req.body.category ?? DISH_CATALOG[idx].category,
      isVeg: req.body.isVeg ?? DISH_CATALOG[idx].isVeg,
      isBestseller: req.body.isBestseller ?? DISH_CATALOG[idx].isBestseller
    };
    
    broadcast({ type: "MENU_UPDATED", menu: DISH_CATALOG.filter(d => d.restaurantId === rId), restaurantId: rId });
    res.json(DISH_CATALOG[idx]);
  });

  app.delete("/api/menu/:id", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    const idx = DISH_CATALOG.findIndex(d => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Dish not found" });

    const rId = DISH_CATALOG[idx].restaurantId;
    if (req.user.role !== 'admin' && rId !== req.user.restaurantId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    DISH_CATALOG = DISH_CATALOG.filter(d => d.id !== req.params.id);
    broadcast({ type: "MENU_UPDATED", menu: DISH_CATALOG.filter(d => d.restaurantId === rId), restaurantId: rId });
    res.json({ success: true });
  });

  // =========================================================================
  // TABLE ENDPOINTS
  // =========================================================================
  app.get("/api/tables", (req, res) => {
    const { restaurantId } = req.query;
    const authHeader = req.headers['authorization'];
    let queryId = restaurantId;

    if (!queryId && authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded: any = jwt.verify(token, JWT_SECRET);
        if (decoded && decoded.restaurantId) {
          queryId = decoded.restaurantId;
        }
      } catch(e) {}
    }

    if (queryId) {
      return res.json(TABLES.filter(t => t.restaurantId === queryId));
    }
    res.json(TABLES);
  });

  function getTableLimit(plan: string): number {
    if (plan === 'Starter') return 5;
    if (plan === 'Professional') return 10;
    return Infinity;
  }

  app.post("/api/tables/:tableId/scan", (req: any, res: any) => {
    const { tableId } = req.params;
    const { restaurantId } = req.body;
    const rId = restaurantId || 'lebistro';

    const clean = tableId.toUpperCase().trim();
    const table = TABLES.find(t => 
      t.restaurantId === rId && 
      (t.id.toUpperCase() === clean || 
       t.name.toUpperCase() === clean || 
       `T${t.name}`.toUpperCase() === clean || 
       t.name.toUpperCase() === `T${clean}` ||
       clean === t.name.toUpperCase().replace(/^T/i, ''))
    );

    if (table) {
      table.scans = (table.scans || 0) + 1;
      broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
      return res.json({ success: true, scans: table.scans });
    }
    res.status(404).json({ error: "Table not found for scan tracking" });
  });

  app.post("/api/tables", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    const rId = req.user.role === 'admin' ? (req.body.restaurantId || 'lebistro') : req.user.restaurantId;
    
    // Enforcement check
    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === rId);
    const plan = sub && sub.status === 'Paid' ? sub.plan : 'Starter';
    const limit = getTableLimit(plan);
    const currentCount = TABLES.filter(t => t.restaurantId === rId).length;
    
    if (currentCount >= limit) {
      return res.status(403).json({ error: `Table Limit Reached: Your current plan only allows up to ${limit} tables. Upgrade your plan to add more tables.` });
    }

    const newTable = {
      id: `T${String(TABLES.length + 1).padStart(2, '0')}-${rId}`,
      name: req.body.name || `T${TABLES.length + 1}`,
      status: req.body.status || 'available',
      capacity: Number(req.body.capacity || 2),
      restaurantId: rId,
      scans: 0
    };
    TABLES.push(newTable);
    broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
    res.status(201).json(newTable);
  });

  app.post("/api/tables/bulk", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    const rId = req.user.role === 'admin' ? (req.body.restaurantId || 'lebistro') : req.user.restaurantId;
    const { count } = req.body;
    if (!count || isNaN(Number(count)) || Number(count) <= 0) {
      return res.status(400).json({ error: "Invalid count" });
    }

    // Enforcement check
    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === rId);
    const plan = sub && sub.status === 'Paid' ? sub.plan : 'Starter';
    const limit = getTableLimit(plan);
    const currentCount = TABLES.filter(t => t.restaurantId === rId).length;

    if (currentCount + Number(count) > limit) {
      return res.status(403).json({ error: `Table Limit Reached: Your current plan only allows up to ${limit} tables. Adding ${count} tables would exceed this limit. Upgrade your plan to add more tables.` });
    }

    const restaurantTables = TABLES.filter(t => t.restaurantId === rId);
    const existingTableNames = restaurantTables.map(t => {
      const nameStr = t.name.replace(/^Table\s+/i, '');
      const num = parseInt(nameStr);
      return isNaN(num) ? 0 : num;
    });

    let maxNum = existingTableNames.length > 0 ? Math.max(...existingTableNames) : 0;
    
    const addedTables = [];
    for (let i = 1; i <= count; i++) {
      const nextNum = maxNum + i;
      const newTable = {
        id: `T${String(TABLES.length + 1).padStart(2, '0')}-${rId}`,
        name: `${nextNum}`,
        status: 'available',
        capacity: 4,
        restaurantId: rId,
        scans: 0
      };
      TABLES.push(newTable);
      addedTables.push(newTable);
    }

    broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
    res.status(201).json({ success: true, count: addedTables.length, tables: TABLES.filter(t => t.restaurantId === rId) });
  });

  app.put("/api/tables/:id", (req, res) => {
    const idx = TABLES.findIndex(t => t.id === req.params.id || t.name === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Table not found" });

    const rId = TABLES[idx].restaurantId;

    TABLES[idx] = {
      ...TABLES[idx],
      status: req.body.status ?? TABLES[idx].status,
      capacity: req.body.capacity !== undefined ? Number(req.body.capacity) : TABLES[idx].capacity
    };

    broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
    res.json(TABLES[idx]);
  });

  app.delete("/api/tables/:id", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Unauthorized access" });
    }
    const idx = TABLES.findIndex(t => t.id === req.params.id || t.name === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Table not found" });

    const rId = TABLES[idx].restaurantId;
    if (req.user.role !== 'admin' && rId !== req.user.restaurantId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    TABLES = TABLES.filter(t => t.id !== req.params.id && t.name !== req.params.id);
    broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
    res.json({ success: true });
  });

  // =========================================================================
  // ORDER ENDPOINTS
  // =========================================================================
  app.get("/api/orders", (req, res) => {
    const { restaurantId } = req.query;
    const authHeader = req.headers['authorization'];
    let queryId = restaurantId;

    if (!queryId && authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded: any = jwt.verify(token, JWT_SECRET);
        if (decoded && decoded.restaurantId) {
          queryId = decoded.restaurantId;
        }
      } catch(e) {}
    }

    if (queryId) {
      return res.json(ORDERS.filter(o => o.restaurantId === queryId));
    }
    res.json(ORDERS);
  });

  app.get("/api/orders/:id", (req, res) => {
    const order = ORDERS.find(o => o.id === req.params.id || o.orderNumber === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  });

  const PROCESSED_IDEMPOTENCY_KEYS = new Set<string>();

  app.post("/api/orders", (req, res) => {
    const { items, subtotal, taxAndService, total, type, tableNumber, paymentMethod, restaurantId, idempotencyKey } = req.body;
    const rId = restaurantId || 'lebistro';

    // Server-side Idempotency check for duplicate order prevention
    if (idempotencyKey && PROCESSED_IDEMPOTENCY_KEYS.has(idempotencyKey)) {
      const existing = ORDERS.find(o => o.idempotencyKey === idempotencyKey);
      if (existing) {
        return res.json(existing);
      }
    }

    // Verify restaurant subscription active status
    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === rId);
    let isExpired = false;
    if (sub) {
      if (sub.status === 'Paid' && sub.expiryDate) {
        const expiry = new Date(sub.expiryDate);
        const today = new Date();
        expiry.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        const diffTime = expiry.getTime() - today.getTime();
        const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (daysRemaining <= 0) {
          isExpired = true;
          sub.status = 'Expired';
          const rest = RESTAURANTS.find(r => r.id === rId);
          if (rest) rest.status = 'offline';
        }
      } else if (sub.status === 'Expired' || sub.status === 'Pending') {
        isExpired = true;
      }
    }

    if (isExpired) {
      return res.status(403).json({ error: "This restaurant is currently offline because the subscription has expired. Please contact the restaurant." });
    }

    const randomOrderNumber = Math.floor(8000 + Math.random() * 1000).toString();
    const now = new Date();
    
    const newOrder = {
      id: `order-${randomOrderNumber}`,
      orderNumber: randomOrderNumber,
      tableNumber: tableNumber,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'received' as const,
      items,
      subtotal,
      taxAndService,
      total,
      type,
      createdAt: now,
      paymentStatus: 'paid',
      paymentMethod: paymentMethod || 'UPI',
      restaurantId: rId,
      idempotencyKey: idempotencyKey || null
    };

    ORDERS.push(newOrder);

    if (idempotencyKey) {
      PROCESSED_IDEMPOTENCY_KEYS.add(idempotencyKey);
    }

    // Update table status if dine-in
    if (type === 'Dine-in') {
      const idx = TABLES.findIndex(t => t.restaurantId === rId && (t.name === tableNumber || t.name === `T${tableNumber}` || `T${t.name}` === tableNumber));
      if (idx !== -1) {
        TABLES[idx].status = 'occupied';
        TABLES[idx].currentOrderId = newOrder.id;
        broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
      }
    }

    // Trigger instant real-time events via socket
    broadcast({ type: "NEW_ORDER", order: newOrder, restaurantId: rId });
    res.status(201).json(newOrder);
  });

  app.put("/api/orders/:id/status", (req, res) => {
    const { status } = req.body;
    const idx = ORDERS.findIndex(o => o.id === req.params.id || o.orderNumber === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Order not found" });

    const order = ORDERS[idx];
    const rId = order.restaurantId || 'lebistro';
    ORDERS[idx].status = status;

    // Release table if cancelled or served
    if (status === 'cancelled' || status === 'served') {
      if (order.type === 'Dine-in') {
        const tIdx = TABLES.findIndex(t => t.restaurantId === rId && (t.name === order.tableNumber || t.name === `T${order.tableNumber}` || `T${t.name}` === order.tableNumber));
        if (tIdx !== -1 && TABLES[tIdx].currentOrderId === order.id) {
          TABLES[tIdx].status = 'available';
          delete TABLES[tIdx].currentOrderId;
          broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
        }
      }
    }

    // Trigger updates
    broadcast({ type: "ORDER_STATUS_UPDATED", orderId: ORDERS[idx].id, order: ORDERS[idx], status, restaurantId: rId });
    res.json(ORDERS[idx]);
  });

  app.delete("/api/orders/:id", (req, res) => {
    const idx = ORDERS.findIndex(o => o.id === req.params.id || o.orderNumber === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Order not found" });

    const deletedOrder = ORDERS[idx];
    const rId = deletedOrder.restaurantId || 'lebistro';
    ORDERS.splice(idx, 1);

    // Release table if it was pointing to this order
    if (deletedOrder.type === 'Dine-in') {
      const tIdx = TABLES.findIndex(t => t.restaurantId === rId && (t.name === deletedOrder.tableNumber || t.name === `T${deletedOrder.tableNumber}` || `T${t.name}` === deletedOrder.tableNumber));
      if (tIdx !== -1 && TABLES[tIdx].currentOrderId === deletedOrder.id) {
        TABLES[tIdx].status = 'available';
        delete TABLES[tIdx].currentOrderId;
        broadcast({ type: "TABLES_UPDATED", tables: TABLES.filter(t => t.restaurantId === rId), restaurantId: rId });
      }
    }

    broadcast({ type: "ORDER_DELETED", orderId: deletedOrder.id, orderNumber: deletedOrder.orderNumber, restaurantId: rId });
    res.json({ success: true, orderId: deletedOrder.id });
  });

  // =========================================================================
  // PLATFORM / RESTAURANT MANAGEMENT (SUPER ADMIN PRIVILEGES)
  // =========================================================================
  app.get("/api/admin/pending-registrations", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const pending = RESTAURANTS.filter(r => r.status === 'Pending Approval').map(r => {
      const mgr = MANAGERS.find(m => m.restaurantId === r.id);
      return {
        id: r.id,
        restaurantName: r.name,
        ownerName: mgr?.name || r.ownerName || 'N/A',
        email: mgr?.email || r.email || 'N/A',
        phone: r.phone || 'N/A',
        address: `${r.address || ''}, ${r.city || ''}, ${r.state || ''}`,
        registrationDate: r.createdAt || 'N/A',
        gstNumber: r.gstNumber || 'N/A'
      };
    });
    res.json(pending);
  });

  app.post("/api/admin/approve-registration", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { id } = req.body;
    const rest = RESTAURANTS.find(r => r.id === id);
    if (rest) {
      rest.status = 'active';
    }
    const mgr = MANAGERS.find(m => m.restaurantId === id);
    if (mgr) {
      mgr.status = 'active';
    }
    // Set default pending subscription so manager can proceed to pay
    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === id);
    if (sub) {
      sub.status = 'Pending';
    }
    const inv = INVOICES.find(i => i.restaurantId === id);
    if (inv) {
      inv.status = 'Pending';
    }
    res.json({ success: true });
  });

  app.post("/api/admin/reject-registration", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { id } = req.body;
    const rest = RESTAURANTS.find(r => r.id === id);
    if (rest) {
      rest.status = 'Rejected';
    }
    const mgr = MANAGERS.find(m => m.restaurantId === id);
    if (mgr) {
      mgr.status = 'Rejected';
    }
    res.json({ success: true });
  });

  app.get("/api/restaurants/by-slug/:slug", (req, res) => {
    const { slug } = req.params;
    const rest = RESTAURANTS.find(r => r.slug === slug);
    if (!rest) {
      return res.status(404).json({ error: "Restaurant not found" });
    }
    res.json(rest);
  });

  app.put("/api/restaurants/my-restaurant/branding", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "manager") {
      return res.status(403).json({ error: "Only restaurant managers can configure branding." });
    }
    const rId = req.user.restaurantId;
    const rest = RESTAURANTS.find(r => r.id === rId);
    if (!rest) {
      return res.status(404).json({ error: "Restaurant not found." });
    }

    const { logo, coverBanner, description, openingHours, themeColor, offers, slug, name } = req.body;

    if (slug && slug !== rest.slug) {
      // Validate slug
      const isValidSlug = /^[a-z0-9-]+$/.test(slug) && !slug.includes(" ");
      if (!isValidSlug) {
        return res.status(400).json({ error: "Slug must contain only lowercase letters, numbers, and hyphens without spaces." });
      }
      const duplicate = RESTAURANTS.find(r => r.slug === slug && r.id !== rId);
      if (duplicate) {
        return res.status(400).json({ error: "This slug is already in use by another restaurant." });
      }
      rest.slug = slug;
    }

    if (name) rest.name = name;
    if (logo !== undefined) rest.logo = logo;
    if (coverBanner !== undefined) rest.coverBanner = coverBanner;
    if (description !== undefined) rest.description = description;
    if (openingHours !== undefined) rest.openingHours = openingHours;
    if (themeColor !== undefined) rest.themeColor = themeColor;
    if (offers !== undefined) rest.offers = offers;

    broadcast({ type: "RESTAURANT_BRANDING_UPDATED", restaurant: rest, restaurantId: rId });
    res.json({ success: true, restaurant: rest });
  });

  app.put("/api/admin/restaurants/:id", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { id } = req.params;
    const rest = RESTAURANTS.find(r => r.id === id);
    if (!rest) return res.status(404).json({ error: "Restaurant not found" });

    const { name, slug, plan, status, location, ownerName, email, phone, address, city, state, gstNumber, logo, coverBanner, description, openingHours, themeColor, offers } = req.body;

    if (slug && slug !== rest.slug) {
      // Validate slug
      const isValidSlug = /^[a-z0-9-]+$/.test(slug) && !slug.includes(" ");
      if (!isValidSlug) {
        return res.status(400).json({ error: "Slug must contain only lowercase letters, numbers, and hyphens without spaces." });
      }
      const duplicate = RESTAURANTS.find(r => r.slug === slug && r.id !== id);
      if (duplicate) {
        return res.status(400).json({ error: "This slug is already in use by another restaurant." });
      }
      rest.slug = slug;
    }

    if (name) rest.name = name;
    if (plan) rest.plan = plan;
    if (status) rest.status = status;
    if (location) {
      rest.location = location;
      rest.city = location;
    }
    if (ownerName) rest.ownerName = ownerName;
    if (email) rest.email = email;
    if (phone) rest.phone = phone;
    if (address) rest.address = address;
    if (city) rest.city = city;
    if (state) rest.state = state;
    if (gstNumber !== undefined) rest.gstNumber = gstNumber;
    if (logo !== undefined) rest.logo = logo;
    if (coverBanner !== undefined) rest.coverBanner = coverBanner;
    if (description !== undefined) rest.description = description;
    if (openingHours !== undefined) rest.openingHours = openingHours;
    if (themeColor !== undefined) rest.themeColor = themeColor;
    if (offers !== undefined) rest.offers = offers;

    broadcast({ type: "RESTAURANT_BRANDING_UPDATED", restaurant: rest, restaurantId: id });
    res.json({ success: true, restaurant: rest });
  });

  app.get("/api/restaurants", (req, res) => res.json(RESTAURANTS));
  app.post("/api/restaurants", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const slug = req.body.slug || req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newRest = {
      id: req.body.id || `rest-${Date.now()}`,
      slug: slug,
      name: req.body.name,
      plan: req.body.plan || 'Starter',
      status: 'active',
      tablesCount: Number(req.body.tablesCount || 0),
      location: req.body.location || 'Mumbai',
      ownerName: req.body.ownerName || 'Manager',
      email: req.body.email || 'manager@test.com',
      phone: req.body.phone || '9999999999',
      address: req.body.address || 'Street address',
      city: req.body.location || 'Mumbai',
      state: 'State',
      gstNumber: '',
      createdAt: new Date().toISOString().split('T')[0]
    };
    RESTAURANTS.push(newRest);
    res.status(201).json(newRest);
  });
  
  app.delete("/api/restaurants/:id", authenticateToken, (req: any, res: any) => {
    const id = req.params.id;
    if (req.user.role !== "admin" && (req.user.role !== "manager" || req.user.restaurantId !== id)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    RESTAURANTS = RESTAURANTS.filter(r => r.id !== id);
    MANAGERS = MANAGERS.filter(m => m.restaurantId !== id);
    DISH_CATALOG = DISH_CATALOG.filter(d => d.restaurantId !== id);
    TABLES = TABLES.filter(t => t.restaurantId !== id);
    ORDERS = ORDERS.filter(o => o.restaurantId !== id);
    SUBSCRIPTIONS = SUBSCRIPTIONS.filter(s => s.restaurantId !== id);
    INVOICES = INVOICES.filter(i => i.restaurantId !== id);

    broadcast({ type: "RESTAURANT_DELETED", restaurantId: id });
    res.json({ success: true, message: "Restaurant and all of its related data cascade deleted." });
  });

  app.get("/api/managers", (req, res) => res.json(MANAGERS));
  app.post("/api/managers", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const newMgr = {
      id: `mgr-${Date.now()}`,
      name: req.body.name,
      email: req.body.email,
      restaurantId: req.body.restaurantId,
      status: 'active'
    };
    MANAGERS.push(newMgr);
    res.status(201).json(newMgr);
  });
  app.delete("/api/managers/:id", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    MANAGERS = MANAGERS.filter(m => m.id !== req.params.id);
    res.json({ success: true });
  });

  app.get("/api/subscriptions", authenticateToken, (req: any, res: any) => {
    // Return list of subscriptions for super admin overview
    const mapped = SUBSCRIPTIONS.map(s => {
      let daysRemaining = 0;
      if (s.status === 'Paid' && s.expiryDate) {
        const expiry = new Date(s.expiryDate);
        const today = new Date();
        expiry.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        const diffTime = expiry.getTime() - today.getTime();
        daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (daysRemaining <= 0) {
          daysRemaining = 0;
          s.status = 'Expired';
          const rest = RESTAURANTS.find(r => r.id === s.restaurantId);
          if (rest) rest.status = 'offline';
        }
      }
      return {
        id: s.id,
        restaurantId: s.restaurantId,
        restaurantName: s.restaurantName,
        managerName: s.managerName || 'Manager',
        plan: s.plan,
        amount: s.amount,
        billing: s.billing,
        startDate: s.startDate || 'N/A',
        expiryDate: s.expiryDate || 'N/A',
        expiry: s.expiryDate || 'N/A',
        daysRemaining: daysRemaining,
        gateway: s.gateway || 'Sandbox Simulator',
        invoiceNumber: s.invoiceNumber || s.id,
        transactionId: s.transactionId || s.paymentId || 'N/A',
        status: s.status
      };
    });
    res.json(mapped);
  });

  app.post("/api/subscriptions", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const newSub = {
      id: `sub-${Date.now()}`,
      restaurantId: req.body.restaurantId || `rest-${Date.now()}`,
      restaurantName: req.body.restaurantName,
      managerName: req.body.managerName || 'Manager',
      plan: req.body.plan || 'Starter',
      amount: Number(req.body.amount || 1999),
      billing: req.body.billing || 'Monthly',
      expiryDate: req.body.expiry || '2027-01-01',
      status: req.body.status || 'Paid',
      startDate: new Date().toISOString().split('T')[0]
    };
    SUBSCRIPTIONS.push(newSub);
    res.status(201).json(newSub);
  });

  // Get current manager's subscription and invoice history
  app.get("/api/subscriptions/my-subscription", authenticateToken, (req: any, res: any) => {
    const restaurantId = req.user.restaurantId || 'lebistro';
    let sub = SUBSCRIPTIONS.find(s => s.restaurantId === restaurantId);
    if (!sub) {
      sub = {
        id: `sub-${restaurantId}`,
        restaurantId: restaurantId,
        restaurantName: restaurantId === 'lebistro' ? 'Le Bistro' : 'New Restaurant',
        managerName: req.user.name || 'Manager',
        plan: 'Starter',
        billing: 'Monthly',
        amount: 999,
        status: 'Pending',
        startDate: '',
        expiryDate: '',
        paymentDate: '',
        transactionId: '',
        paymentId: '',
        orderId: '',
        gateway: 'Sandbox Simulator',
        invoiceNumber: ''
      };
      SUBSCRIPTIONS.push(sub);
    }

    // Calculate days remaining dynamically
    let daysRemaining = 0;
    if (sub.status === 'Paid' && sub.expiryDate) {
      const expiry = new Date(sub.expiryDate);
      const today = new Date();
      // Zero out hours to calculate exact days remaining
      expiry.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      const diffTime = expiry.getTime() - today.getTime();
      daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (daysRemaining <= 0) {
        daysRemaining = 0;
        sub.status = 'Expired';
        const rest = RESTAURANTS.find(r => r.id === restaurantId);
        if (rest) rest.status = 'offline';
      } else {
        const rest = RESTAURANTS.find(r => r.id === restaurantId);
        if (rest && rest.status === 'offline') {
          rest.status = 'active';
        }
      }
    }

    const myInvoices = INVOICES.filter(i => i.restaurantId === restaurantId);

    res.json({ subscription: { ...sub, daysRemaining }, invoices: myInvoices });
  });

  function getPlanPrice(p: string): number {
    if (p === 'Starter') return 999;
    if (p === 'Professional') return 1999;
    if (p === 'Enterprise') return 3999;
    if (p === 'Annual Enterprise') return 14999;
    return 999;
  }

  function getPlanValidityDays(p: string): number {
    if (p === 'Starter') return 30;
    if (p === 'Professional') return 30;
    if (p === 'Enterprise') return 90;
    if (p === 'Annual Enterprise') return 365;
    return 30;
  }

  // Manager selects a subscription plan & generates a gateway Order
  app.post("/api/subscriptions/select-plan", authenticateToken, async (req: any, res: any) => {
    const restaurantId = req.user.restaurantId || 'lebistro';
    const { plan, billing } = req.body; // e.g. Starter, Professional, Enterprise, Annual Enterprise
    
    // Pricing lookup based on prompt spec
    const price = getPlanPrice(plan);

    let sub = SUBSCRIPTIONS.find(s => s.restaurantId === restaurantId);
    if (!sub) {
      sub = {
        id: `sub-${restaurantId}`,
        restaurantId: restaurantId,
        restaurantName: restaurantId === 'lebistro' ? 'Le Bistro' : 'New Restaurant',
        managerName: req.user.name || 'Le Bistro Manager',
        plan,
        billing,
        amount: price,
        status: 'Pending',
        startDate: '',
        expiryDate: '',
        paymentDate: '',
        transactionId: '',
        paymentId: '',
        orderId: '',
        gateway: activePaymentGateway.name,
        invoiceNumber: ''
      };
      SUBSCRIPTIONS.push(sub);
    } else {
      sub.plan = plan;
      sub.billing = billing;
      sub.amount = price;
      sub.status = 'Pending';
      sub.startDate = '';
      sub.expiryDate = '';
      sub.paymentDate = '';
    }

    // Auto-generate invoice in Pending state
    const invoiceId = `inv-${Date.now()}`;
    const newInv: any = {
      id: invoiceId,
      restaurantId: restaurantId,
      restaurantName: sub.restaurantName,
      managerName: sub.managerName,
      plan,
      billing,
      amount: price,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      transactionId: '',
      paymentId: '',
      orderId: '',
      gateway: activePaymentGateway.name
    };
    INVOICES.push(newInv);

    // Modular Payment Gateway abstraction call
    let gatewayOrder;
    try {
      gatewayOrder = await activePaymentGateway.createOrder({ invoiceId, amount: price });
    } catch (err) {
      console.error("Payment gateway order creation failed:", err);
      return res.status(500).json({ error: "Failed to initialize payment with the gateway." });
    }

    // Save gateway order ID to models
    sub.orderId = gatewayOrder.orderId;
    newInv.orderId = gatewayOrder.orderId;

    // Broadcast instant update to Admin Dashboard WebSocket listeners
    broadcast({ type: "NEW_PAYMENT_REQUEST" });

    res.json({
      subscription: sub,
      invoice: newInv,
      orderId: gatewayOrder.orderId,
      keyId: "", // Mock system does not require a public key ID
      amount: gatewayOrder.amount,
      isSandbox: gatewayOrder.isMock
    });
  });

  // Secure signature-verified payment confirmation
  app.post("/api/subscriptions/verify-payment", authenticateToken, (req: any, res: any) => {
    const restaurantId = req.user.restaurantId || 'lebistro';
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan, billing } = req.body;

    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === restaurantId);
    if (!sub) return res.status(404).json({ error: "Subscription not found" });

    // Find the pending invoice matching this order ID or get the latest pending one
    let inv = INVOICES.find(i => i.orderId === razorpay_order_id);
    if (!inv) {
      inv = INVOICES.filter(i => i.restaurantId === restaurantId && i.status === 'Pending').pop();
    }
    if (!inv) return res.status(404).json({ error: "Invoice record not found" });

    // Key Validation & Modular Verification Check via our gateway provider
    const isVerified = activePaymentGateway.verifySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!isVerified) {
      inv.status = 'Failed';
      sub.status = 'Pending';
      return res.status(400).json({ error: "Payment verification failed. Invalid mock parameters." });
    }

    // Activate subscription & mark invoice as Paid
    sub.status = 'Paid';
    inv.status = 'Paid';

    // Calculate billing cycle expiration date based on the selected plan
    const start = new Date();
    const expiry = new Date();
    const validityDays = getPlanValidityDays(plan);
    expiry.setDate(start.getDate() + validityDays);

    const todayStr = start.toISOString().split('T')[0];
    const expiryStr = expiry.toISOString().split('T')[0];

    // Store payment audit properties
    sub.startDate = todayStr;
    sub.expiryDate = expiryStr;
    sub.paymentDate = todayStr;
    sub.transactionId = razorpay_payment_id;
    sub.paymentId = razorpay_payment_id;
    sub.orderId = razorpay_order_id;
    sub.gateway = activePaymentGateway.name;
    sub.invoiceNumber = inv.id;

    inv.status = 'Paid';
    inv.transactionId = razorpay_payment_id;
    inv.paymentId = razorpay_payment_id;
    inv.orderId = razorpay_order_id;
    inv.gateway = activePaymentGateway.name;
    inv.date = todayStr;
    inv.expiryDate = expiryStr;

    // Update restaurant tenant tier & status
    const rest = RESTAURANTS.find(r => r.id === restaurantId);
    if (rest) {
      rest.plan = plan;
      rest.status = 'active';
    }

    // Broadcast instant update to Admin Dashboard WebSocket listeners
    broadcast({ type: "SUBSCRIPTION_UPDATED" });

    res.json({ success: true, subscription: sub, invoice: inv });
  });

  // Track failed payment gateway checkouts
  app.post("/api/subscriptions/payment-failed", authenticateToken, (req: any, res: any) => {
    const restaurantId = req.user.restaurantId || 'lebistro';
    const { orderId } = req.body;

    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === restaurantId);
    if (sub) {
      sub.status = 'Pending'; // Dashboard remains locked
    }

    const inv = INVOICES.find(i => i.orderId === orderId) || 
                INVOICES.filter(i => i.restaurantId === restaurantId && i.status === 'Pending').pop();
    if (inv) {
      inv.status = 'Failed';
    }

    res.json({ success: true, subscription: sub, invoice: inv });
  });

  // Manager triggers manual "I Have Paid" (Backup manual review flow)
  app.post("/api/subscriptions/pay", authenticateToken, (req: any, res: any) => {
    const restaurantId = req.user.restaurantId || 'lebistro';
    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === restaurantId);
    if (!sub) return res.status(404).json({ error: "Subscription not found" });

    sub.status = 'Under Verification';
    sub.paymentDate = new Date().toISOString().split('T')[0];

    // Update pending/rejected invoices for this restaurant to 'Under Verification'
    const pendingInvoices = INVOICES.filter(i => i.restaurantId === restaurantId && (i.status === 'Pending' || i.status === 'Rejected'));
    if (pendingInvoices.length > 0) {
      pendingInvoices[pendingInvoices.length - 1].status = 'Under Verification';
    }

    // Broadcast instant update to Admin Dashboard WebSocket listeners
    broadcast({ type: "NEW_PAYMENT_REQUEST" });

    res.json({ success: true, subscription: sub });
  });

  // Super Admin view: get all payment requests (or all invoices)
  app.get("/api/admin/pending-payments", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    
    // Return all invoices for verification lists
    const paymentRequests = INVOICES.map(inv => {
      const sub = SUBSCRIPTIONS.find(s => s.restaurantId === inv.restaurantId);
      return {
        invoiceId: inv.id,
        restaurantId: inv.restaurantId,
        restaurantName: inv.restaurantName,
        managerName: inv.managerName,
        plan: inv.plan,
        billing: inv.billing,
        amount: inv.amount,
        paymentDate: sub?.paymentDate || inv.date,
        status: inv.status
      };
    });
    res.json(paymentRequests);
  });

  // Super Admin action: approve or reject payment manually
  app.post("/api/admin/verify-payment", authenticateToken, (req: any, res: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    const { invoiceId, action } = req.body; // action: 'approve' | 'reject'

    const inv = INVOICES.find(i => i.id === invoiceId);
    if (!inv) return res.status(404).json({ error: "Invoice not found" });

    const sub = SUBSCRIPTIONS.find(s => s.restaurantId === inv.restaurantId);
    if (!sub) return res.status(404).json({ error: "Subscription not found" });

    if (action === 'approve') {
      inv.status = 'Paid';
      sub.status = 'Paid';
      
      // Calculate dynamic start & expiry
      const start = new Date();
      const expiry = new Date();
      if (inv.billing === 'Yearly') {
        expiry.setFullYear(start.getFullYear() + 1);
      } else {
        expiry.setDate(start.getDate() + 30);
      }
      
      const todayStr = start.toISOString().split('T')[0];
      const expiryStr = expiry.toISOString().split('T')[0];

      sub.startDate = todayStr;
      sub.expiryDate = expiryStr;
      sub.paymentDate = todayStr;
      sub.transactionId = `tx_man_${Date.now()}`;
      sub.paymentId = `pay_man_${Date.now()}`;
      sub.gateway = 'Manual Approved';
      sub.invoiceNumber = inv.id;

      inv.status = 'Paid';
      inv.transactionId = sub.transactionId;
      inv.paymentId = sub.paymentId;
      inv.gateway = 'Manual Approved';
      inv.date = todayStr;
      inv.expiryDate = expiryStr;

      // Update tenant restaurant status to active and update its tier
      const rest = RESTAURANTS.find(r => r.id === inv.restaurantId);
      if (rest) {
        rest.plan = inv.plan;
        rest.status = 'active';
      }
    } else {
      inv.status = 'Rejected';
      sub.status = 'Rejected';
    }

    res.json({ success: true, invoice: inv, subscription: sub });
  });

  // Razorpay Webhook Endpoint
  app.post("/api/webhooks/razorpay", (req: any, res: any) => {
    const signature = req.headers["x-razorpay-signature"];
    const webhookSecret = process.env.WEBHOOK_SECRET || "";
    
    if (webhookSecret && signature) {
      try {
        const expectedSignature = crypto
          .createHmac("sha256", webhookSecret)
          .update(JSON.stringify(req.body))
          .digest("hex");
        
        if (expectedSignature !== signature) {
          return res.status(400).json({ error: "Invalid webhook signature" });
        }
      } catch (err) {
        console.error("Webhook cryptography error:", err);
        return res.status(500).json({ error: "Internal webhook processor error" });
      }
    }
    
    // Process payment capture event
    const event = req.body.event;
    if (event === "payment.captured" || event === "order.paid") {
      const paymentEntity = req.body.payload?.payment?.entity || {};
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;
      
      // Find sub/invoice by orderId
      const sub = SUBSCRIPTIONS.find(s => s.orderId === orderId);
      const inv = INVOICES.find(i => i.orderId === orderId);
      
      if (sub && inv) {
        sub.status = "Paid";
        inv.status = "Paid";
        
        const start = new Date();
        const expiry = new Date();
        if (sub.billing === "Yearly") {
          expiry.setFullYear(start.getFullYear() + 1);
        } else {
          expiry.setDate(start.getDate() + 30);
        }
        
        const todayStr = start.toISOString().split("T")[0];
        const expiryStr = expiry.toISOString().split("T")[0];

        sub.startDate = todayStr;
        sub.expiryDate = expiryStr;
        sub.paymentDate = todayStr;
        sub.transactionId = paymentId;
        sub.paymentId = paymentId;
        sub.gateway = "Razorpay (Webhook)";
        sub.invoiceNumber = inv.id;
        
        inv.status = "Paid";
        inv.transactionId = paymentId;
        inv.paymentId = paymentId;
        inv.gateway = "Razorpay (Webhook)";
        inv.date = todayStr;
        inv.expiryDate = expiryStr;
        
        // Update restaurant
        const rest = RESTAURANTS.find(r => r.id === sub.restaurantId);
        if (rest) {
          rest.plan = sub.plan;
          rest.status = "active";
        }
        console.log(`[Webhook] Razorpay verified payment and activated for order ${orderId}`);
      }
    }
    
    res.json({ status: "ok" });
  });

  // Serve static assets from production build folder
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[OrderMint FullStack Server] listening live on http://0.0.0.0:${PORT}`);
  });
}

startServer();
