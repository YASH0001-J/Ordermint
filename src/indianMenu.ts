export function getInitialIndianMenu(restaurantId: string): any[] {
  const dishes = [
    // --- NORTH INDIAN (20 items) ---
    {
      name: "Butter Chicken (Murgh Makhani)",
      description: "Tender boneless tandoori chicken simmered in a rich, creamy tomato gravy with butter and aromatic fenugreek.",
      price: 380,
      image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Paneer Butter Masala",
      description: "Soft cottage cheese cubes cooked in a sweet and mildly spiced creamy tomato gravy with a touch of butter.",
      price: 320,
      image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "North Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Dal Makhani",
      description: "Classic black lentils and red kidney beans slow-cooked overnight with cream, butter, and gentle ground spices.",
      price: 280,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Shahi Paneer",
      description: "Cottage cheese cubes bathed in a royal, thick gravy of cashew nuts, cream, yogurt, and sweet spices.",
      price: 340,
      image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Kadai Paneer",
      description: "Paneer chunks tossed with bell peppers, onions, tomatoes, and coarsely crushed coriander seeds in a wok.",
      price: 310,
      image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Amritsari Chole Bhature",
      description: "Spicy chickpea curry prepared in authentic Punjabi spices, served with two fluffy deep-fried leavened flatbreads.",
      price: 180,
      image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Rajma Chawal Combo",
      description: "A comforting bowl of red kidney beans slow-simmered in onion-tomato masala, served over steamed basmati rice.",
      price: 160,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Tandoori Roti",
      description: "Whole wheat unleavened flatbread baked to perfection in a traditional clay oven (tandoor).",
      price: 30,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Butter Naan",
      description: "Super soft leavened clay oven flatbread generously glazed with premium fresh butter.",
      price: 60,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "North Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Garlic Naan",
      description: "Soft tandoori flatbread topped with minced garlic, fresh coriander leaves, and brush-glazed with warm butter.",
      price: 75,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Jeera Rice",
      description: "Fragrant premium Basmati rice tempered with roasted cumin seeds and fresh ghee.",
      price: 130,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Aloo Paratha with Curd",
      description: "Golden griddle flatbread stuffed with spiced mashed potatoes, served with fresh curd and spicy pickle.",
      price: 120,
      image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Laccha Paratha",
      description: "Crispy, multi-layered golden brown tandoori flatbread, perfect pairing with heavy rich curries.",
      price: 65,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Veg Korma",
      description: "Assorted garden vegetables slow-simmered in an exquisite rich, aromatic coconut and cashew nut gravy.",
      price: 260,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Chicken Tikka Masala",
      description: "Smoked chicken tikka kebabs cooked in an intensely flavored onion, tomato, and cashew nut masala gravy.",
      price: 390,
      image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Kashmiri Rogan Josh",
      description: "A classic robust lamb curry from Kashmir, slow-cooked in a thin gravy infused with dried ginger and alkanet root.",
      price: 450,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "North Indian",
      isVeg: false,
      isBestseller: false
    },
    {
      name: "Aromatic Veg Biryani",
      description: "Slow dum-cooked basmati rice loaded with fresh vegetables, mint, saffron, and aromatic cardamom, served with raita.",
      price: 290,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Dum Pukht Chicken Biryani",
      description: "Authentic Awadhi-style chicken and basmati rice slow-cooked in a sealed clay pot with rose water and saffron.",
      price: 360,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Hyderabadi Mutton Biryani",
      description: "Spicy layered long-grain basmati rice with marinated raw mutton, cooked on a slow coal fire for premium deep aroma.",
      price: 480,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "North Indian",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Malai Kofta",
      description: "Crispy paneer and potato dumplings stuffed with dry fruits, soaked in an ultra-luxurious sweet creamy white gravy.",
      price: 330,
      image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "North Indian",
      isVeg: true,
      isBestseller: false
    },

    // --- SOUTH INDIAN (18 items) ---
    {
      name: "Classic Masala Dosa",
      description: "Thin crispy fermented rice crepe stuffed with a mildly spiced, tempered mustard mashed potato filling, served with sambar and chutneys.",
      price: 140,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "South Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Golden Ghee Roast Plain Dosa",
      description: "Large, wafer-thin paper-crispy dosa roasted beautifully with aromatic pure desi cow ghee.",
      price: 120,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Mysore Masala Dosa",
      description: "Crispy dosa smeared with a fiery, tangy garlic-red chili chutney paste and stuffed with rich potato mash.",
      price: 160,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "South Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Steamed Button Idli (4 Pcs)",
      description: "Fluffy, melt-in-mouth steamed fermented rice cakes served with steaming hot lentil sambar and fresh coconut chutney.",
      price: 80,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Medhu Vada (2 Pcs)",
      description: "Crispy-on-outside, soft-on-inside savory fried lentil donuts infused with black pepper, curry leaves, and green chilies.",
      price: 90,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "South Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Onion Tomato Uttapam",
      description: "Thick savory rice pancake topped with fresh chopped onions, juicy tomatoes, green chilies, and coriander leaves.",
      price: 130,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Ghee Pongal",
      description: "A soothing rice and split yellow lentil porridge tempered with black peppercorns, ginger, cashews, and rich ghee.",
      price: 110,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Lemon Rice",
      description: "Tangy basmati rice tossed with freshly squeezed lemon juice, toasted peanuts, mustard seeds, curry leaves, and green chilies.",
      price: 120,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Southern Curd Rice",
      description: "Cool comforting rice mixed with fresh yogurt and cream, tempered with mustard seeds, red chilies, curry leaves, and pomegranate.",
      price: 100,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Rava Onion Dosa",
      description: "Lacy, ultra-crisp semolina dosa sprinkled with chopped raw onions, whole black peppercorns, and cumin seeds.",
      price: 150,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Sambar Vada Dip",
      description: "Crispy savory lentil donuts fully submerged in a bowl of aromatic piping hot vegetable sambar.",
      price: 100,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Ghee Podi Idli Toss",
      description: "Bite-sized baby idlis tossed with rich ghee and authentic gun powder (spicy dry lentil and sesame spice mix).",
      price: 130,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "South Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Tomato Bath",
      description: "Spicy, tangy semolina dish cooked with juicy tomatoes, southern green peas, and fresh grated coconut.",
      price: 100,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.4,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Coconut Rice",
      description: "Rich basmati rice tossed with freshly grated coconut, split bengal gram, cashew nuts, and roasted curry leaves.",
      price: 130,
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Puffed Poori with Potato Sagu",
      description: "Three deep-fried golden wheat pooris served with a classic southern dry potato curry cooked with chickpea flour and turmeric.",
      price: 120,
      image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "South Indian",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Malabar Parotta with Veg Kurma",
      description: "Two flaky, multi-layered southern flatbreads made of maida, served with an authentic spiced southern vegetable stew.",
      price: 180,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "South Indian",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Chicken 65",
      description: "A fiery, deep-fried chicken appetizer loaded with curry leaves, yogurt marinade, garlic, and hot red chilies.",
      price: 250,
      image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "South Indian",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Podi Masala Dosa",
      description: "Thin crispy crepe smeared with rich gun powder podi spice, filled with signature spiced potato mash.",
      price: 155,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "South Indian",
      isVeg: true,
      isBestseller: true
    },

    // --- CHINESE (16 items) ---
    {
      name: "Veg Hakka Noodles",
      description: "Wok-tossed stir-fried thin noodles loaded with crunchy cabbage, bell peppers, carrots, and light premium soy sauce.",
      price: 180,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Chinese",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Sichuan Chicken Noodles",
      description: "Spicy wok-tossed noodles in a homemade fiery Schezwan chili paste with shredded chicken and spring onions.",
      price: 220,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Chinese",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Classic Veg Fried Rice",
      description: "Stir-fried premium fragrant rice tossed with finely diced carrot, beans, sweet corn, white pepper, and light sesame oil.",
      price: 170,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Chicken Egg Fried Rice",
      description: "High flame stir-fried rice loaded with scrambled farm eggs, shredded chicken, soy sauce, and scallions.",
      price: 210,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Chinese",
      isVeg: false,
      isBestseller: false
    },
    {
      name: "Veg Manchurian Gravy",
      description: "Crispy grated cabbage dumplings simmered in a dark, thick, tangy, and savory ginger-garlic soy gravy.",
      price: 220,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Chinese",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Chilli Paneer Dry",
      description: "Crispy batter-coated paneer cubes tossed in a wok with green bell peppers, red onion chunks, and dark sweet soy sauce.",
      price: 240,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Chinese",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Crispy Spring Rolls",
      description: "Deep-fried golden pastry sheets packed with seasoned julienned cabbage, carrots, glass noodles, served with sweet chili dip.",
      price: 140,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Steamed Veg Momos (6 Pcs)",
      description: "Authentic thin-wrapped Himalayan dumplings stuffed with finely minced vegetables, served with a fiery red sesame chili chutney.",
      price: 120,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Chinese",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Pan Fried Chicken Momos (6 Pcs)",
      description: "Stuffed chicken dumplings pan-seared to a crispy bottom golden glaze, tossed in a semi-dry sweet chili garlic sauce.",
      price: 160,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Chinese",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Gobi Manchurian Dry",
      description: "Indo-Chinese favorite comprising crispy batter-fried cauliflower florets seasoned with spring onion and green chilies.",
      price: 190,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Manchow Soup with Crispy Noodles",
      description: "A dark hot ginger-garlic soup loaded with finely chopped vegetables and served with a side of crispy golden noodles.",
      price: 110,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Chilli Chicken Gravy",
      description: "Boneless chicken cubes coated in batter, deep-fried and simmered in a dark thick soya sauce infused with green chilies.",
      price: 280,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Chinese",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Honey Chilli Potato",
      description: "Deep-fried crispy potato batons glazed in a sweet honey and fiery red chili paste, sprinkled with roasted sesame seeds.",
      price: 160,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Chinese",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Sweet and Sour Stir Veggies",
      description: "Broccoli, zucchini, baby corn, mushrooms, and bell peppers sautéed in a pineapple-based red sweet & sour sauce.",
      price: 220,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop",
      rating: 4.4,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "American Veg Chopsuey",
      description: "Deep-fried crispy noodles topped with a sweet, tangy red tomato sauce loaded with shredded vegetables.",
      price: 210,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Schezwan Dry Paneer",
      description: "Crispy fried cottage cheese chunks wok-tossed with fresh red dry chilies, celery, and spicy pepper oil.",
      price: 245,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Chinese",
      isVeg: true,
      isBestseller: false
    },

    // --- FAST FOOD (17 items) ---
    {
      name: "Aloo Tikki Double Decker Burger",
      description: "Two crispy golden spiced potato patties with sliced red onion, ripe tomato, and sweet tandoori mayo in soft buns.",
      price: 110,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Fast Food",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Spicy Crispy Paneer Burger",
      description: "Crunchy batter-fried panko paneer block, loaded with spicy sriracha sauce, liquid cheese spread, and shredded lettuce.",
      price: 160,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Fast Food",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Margherita Cheese Pizza (9 Inches)",
      description: "Freshly rolled sourdough base topped with premium Italian tomato concasse, loaded with fresh stringy mozzarella and dry oregano.",
      price: 240,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Fast Food",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Veggie Supreme Garden Pizza",
      description: "Freshly baked pizza loaded with black olives, golden sweet corn, crisp onions, green bell pepper, and juicy jalapeño slices.",
      price: 290,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Paneer Tikka Fusion Pizza",
      description: "Indian fusion flatbread topped with diced charcoal-smoked paneer tikka, red bell peppers, and fresh coriander mint drizzle.",
      price: 320,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Fast Food",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Crispy Salted Fries (Regular)",
      description: "Crispy salted golden french fries served with sweet tomato ketchup.",
      price: 90,
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Spicy Peri Peri Crinkle Fries",
      description: "Crispy hot french fries tossed in a generous dusting of sour-spicy South African peri peri spice mix.",
      price: 110,
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Fast Food",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Veg Grilled Club Sandwich",
      description: "Three layers of butter-toasted white bread packed with sliced beetroot, potato, cucumber, tomato, green chutney, and processed cheese.",
      price: 140,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Aloo Masala Toast Sandwich",
      description: "Butter-toasted sandwich stuffed with southern tempered potato mash, dry green peas, and tangy sandwich masala.",
      price: 100,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Peri Peri Paneer Kathi Wrap",
      description: "Layered whole wheat paratha wrapped tightly around grilled paneer fingers tossed in capsicum onion and mint mayonnaise.",
      price: 150,
      image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Fast Food",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Crispy Chicken Kathi Wrap",
      description: "Golden batter-fried shredded chicken roll wrapped inside a layered flatbread with lime juice, raw sliced onion rings, and egg.",
      price: 180,
      image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Fast Food",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Tandoori Chicken Tikka Burger",
      description: "Soft butter buns loaded with charcoal-grilled spicy chicken tikka, spicy tandoori dressing, and fresh cabbage slaw.",
      price: 180,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Fast Food",
      isVeg: false,
      isBestseller: true
    },
    {
      name: "Mac & Cheese Loaded Bowl",
      description: "Baked elbow macaroni in a highly rich three-cheese sauce, topped with toasted garlic bread crumbs.",
      price: 220,
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Garlic Bread with Cheese (4 Pcs)",
      description: "Oven-toasted French baguette slices smeared with garlic butter, topped with melted mozzarella and green chili flakes.",
      price: 130,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Ultimate BBQ Chicken Pizza",
      description: "Fresh dough baked with smoked barbecue chicken bits, caramelized red onion strings, and sharp cheddar cheese.",
      price: 340,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Fast Food",
      isVeg: false,
      isBestseller: false
    },
    {
      name: "Tex-Mex Crispy Onion Rings",
      description: "10 pieces of thick white onion rings dipped in Mexican spiced batter and crumb-fried, served with ranch dressing.",
      price: 120,
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Fast Food",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Smoky Chicken Club Sandwich",
      description: "Butter-toasted triple decker sandwich with chicken breast slices, fried egg yolk, sliced cucumber, and black pepper mayo.",
      price: 190,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Fast Food",
      isVeg: false,
      isBestseller: false
    },

    // --- BEVERAGES (17 items) ---
    {
      name: "Adrak Elaichi Masala Chai",
      description: "Freshly brewed strong Indian milk tea infused with crushed ginger and aromatic green cardamom pod powder.",
      price: 45,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Beverages",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Southern Filter Coffee",
      description: "Authentic southern chicory-blend coffee frothed beautifully with hot milk using brass dabarah glasses.",
      price: 55,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Beverages",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Classic Cold Coffee",
      description: "Chilled whipped coffee blended with thick full-cream milk, vanilla ice cream scoop, and dark cocoa powder.",
      price: 120,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Beverages",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Thick Chocolate Cold Coffee",
      description: "Our signature cold brew coffee blended with rich Hershey chocolate syrup, topped with roasted chocolate chips.",
      price: 140,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Beverages",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Refreshing Virgin Mint Mojito",
      description: "A cool sparkling mocktail comprising crushed fresh lime wedges, garden mint leaves, sugar syrup, and soda on crushed ice.",
      price: 110,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Beverages",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Watermelon Basil Spritzer",
      description: "Cold-pressed sweet watermelon juice shaken with sprigs of fresh basil, lime juice, and carbonated mineral water.",
      price: 130,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Punjabi Mango Lassi",
      description: "Thick, creamy yogurt-based smoothie whipped beautifully with sweet Alphonso mango pulp and saffron strings.",
      price: 120,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Beverages",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Sweet Cardamom Lassi",
      description: "Classic rich yogurt drink whipped till highly frothy, seasoned with sweet rose water and powdered green cardamom.",
      price: 90,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Masala Butter Milk (Chaas)",
      description: "Light dilute yogurt cooler churned with roasted cumin powder, black salt, fresh ginger, green chili, and coriander.",
      price: 60,
      image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Fresh Lime Soda (Sweet & Salt)",
      description: "Refreshing fizzy soda water mixed with fresh key lime juice, sugar, salt, served in a condensation-covered tall glass.",
      price: 70,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Thick Chocolate Milkshake",
      description: "Decadent milkshake whipped with premium cocoa powder, dark chocolate ice cream, and chocolate fudge sauce.",
      price: 150,
      image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Strawberry Cream Milkshake",
      description: "Blended pink milkshake packed with wild strawberry crush, sweet cream, and vanilla bean extract.",
      price: 140,
      image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Rich Mango Milkshake",
      description: "Creamy summer special milkshake blended with sweet mango slices and fresh whole cream milk.",
      price: 150,
      image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Cold Pressed Orange Juice",
      description: "100% natural, freshly extracted sweet and tangy Nagpur orange juice without added sugar.",
      price: 120,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Cold Pressed Watermelon Juice",
      description: "Hydrating and sweet freshly crushed watermelon juice served chilled with a hint of fresh black salt.",
      price: 100,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Classic Soft Drinks (Coke / Sprite / Thums Up)",
      description: "330 ml chilled carbonated beverage can, served with ice cubes and lemon slices.",
      price: 50,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Mineral Water (1 Litre)",
      description: "Packaged premium spring mineral water bottle chilled to perfection.",
      price: 30,
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop",
      rating: 4.4,
      category: "Beverages",
      isVeg: true,
      isBestseller: false
    },

    // --- DESSERTS (16 items) ---
    {
      name: "Warm Gulab Jamun (2 Pcs)",
      description: "Fried dumpling balls made of solid milk curd (khoya), soaked in warm sweet cardamom sugar syrup.",
      price: 70,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Desserts",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Classic Rasmalai (2 Pcs)",
      description: "Super soft flattened paneer discs poached in sweetened, saffron-scented, thickened milk, garnished with pistachio slivers.",
      price: 90,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Desserts",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Fudge Brownie with Vanilla Ice Cream",
      description: "A rich, gooey chocolate fudge brownie slice served warm alongside a cold scoop of vanilla bean ice cream.",
      price: 150,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Desserts",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Sizzling Chocolate Brownie",
      description: "Warm walnut brownie served on a sizzling hot iron skillet, loaded with vanilla ice cream and hot chocolate fudge stream.",
      price: 190,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.9,
      category: "Desserts",
      isVeg: true,
      isBestseller: true
    },
    {
      name: "Desi Gajar Ka Halwa",
      description: "Slow-cooked carrot pudding prepared beautifully with fresh grated winter carrots, ghee, whole milk, and dry fruits.",
      price: 110,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Kesar Pista Kulfi",
      description: "Traditional frozen dairy dessert stick dense and creamy, flavored with saffron, cardamom, almond, and pistachios.",
      price: 80,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Moong Dal Halwa",
      description: "Extremely rich classic golden pudding prepared with yellow split moong lentils, deep-fried in lots of pure ghee and sugar.",
      price: 120,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "New York baked Cheesecake",
      description: "An authentic creamy dense baked cheesecake on a rich buttery graham cracker crumb crust.",
      price: 180,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Double Chocolate Ice Cream Scoop",
      description: "Rich dark chocolate ice cream prepared with pure Belgian cocoa paste.",
      price: 70,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Alphanso Mango Ice Cream Scoop",
      description: "Refreshing creamy frozen dessert whipped with pure seasonal sweet Alphonso mango pulp.",
      price: 70,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Tender Coconut Ice Cream",
      description: "Chilled natural frozen milk scoop packed with shredded tender coconut malai bits.",
      price: 80,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Sweet Rabri Cup",
      description: "Traditional northern sweet dish prepared by slow-boiling whole milk until it reduces to cream layers, mixed with nuts.",
      price: 80,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.7,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Kesari Rice Kheer",
      description: "Fragrant rice cooked in sweetened thickened milk, infused with saffron, nutmeg, and dry almonds.",
      price: 80,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.6,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Red Velvet Jar Cake",
      description: "A compact sweet dessert jar layering vibrant red velvet cake crumbs and sweet vanilla cream cheese icing.",
      price: 130,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.5,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Rose Rabri Falooda Cup",
      description: "Chilled street-style sweet beverage cup containing falooda noodles, rose syrup, sweet sabja basil seeds, milk, and rabri cream.",
      price: 140,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    },
    {
      name: "Shahi Tukda Plate",
      description: "Ghee fried bread slices soaked in thick saffron sugar syrup, covered with thick nuts and warm rabri layer.",
      price: 110,
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop",
      rating: 4.8,
      category: "Desserts",
      isVeg: true,
      isBestseller: false
    }
  ];

  return dishes.map((d, index) => ({
    id: `dish-ind-${index + 1}-${restaurantId}`,
    ...d,
    restaurantId: restaurantId
  }));
}
