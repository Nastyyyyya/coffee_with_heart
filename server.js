// Express для створення веб-сервера
const express = require("express");
const MongoClient = require("mongodb").MongoClient;
const path = require("path");
const app = express();
const PORT = 5000;
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Підключення до MongoDB
const uri =
  "mongodb+srv://sonce:OOPww1mUmMqQQxfZ@cluster0.3baqpec.mongodb.net/coffee_with_heart?retryWrites=true&w=majority&appName=Cluster0";

MongoClient.connect(uri)
  .then((client) => {
    db = client.db("coffee_with_love");
    console.log("Connected to Database");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("DB error:", error);
  });

// Додаємо middleware для парсингу JSON-запитів
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "public", "html")));

app.get("/menu", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "html", "menu.html"));
});

app.get("/api/users/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

// Реєстрація
app.post("/api/users/register", async (req, res) => {
  const { name, email, password, phone, address, loyalty_points, role } =
    req.body;

  if (!name || !email || !password || !phone || !address) {
    return res.status(400).json({ message: "Заповніть всі обов'язкові поля" });
  }

  try {
    const existingUser = await db.collection("users").findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Користувач вже існує" });
    }

    const newUser = {
      email: email,
      password_hash: password,
      name: name,
      phone_number: phone,
      address: address,
      loyalty_points: loyalty_points || 0,
      role: role || "client",
      order_history: [],
      preferences: {},
    };

    const result = await db.collection("users").insertOne(newUser);

    res.status(201).json({
      message: "Користувача успішно зареєстровано!",
      user_id: result.insertedId,
      name,
      email,
      role: newUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: "Помилка при реєстрації", error });
  }
});

app.get("/api/users/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

// Логін
app.post("/api/users/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await db.collection("users").findOne({
      email: email,
      password_hash: password,
    });

    if (!user) {
      return res.status(401).json({ message: "Невірний email або пароль" });
    }

    // Створення JWT токену
    const token = jwt.sign(
      { user_id: user._id, role: user.role },
      process.env.JWT_SECRET || "default_secret",
      { expiresIn: "1h" },
    );

    res.status(200).json({
      message: "Успішний вхід",
      user_id: user._id,
      role: user.role,
      name: user.name,
      email: user.email,
      token: token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

app.get("/api/users/delete", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "delete_user.html"));
});

const { ObjectId } = require("mongodb");

// Видалити користувача
app.delete("/api/users/delete/id/:id", async (req, res) => {
  const id = req.params.id;

  if (!id) {
    return res.status(400).json({ message: "ID обов'язковий" });
  }

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Невалідний ObjectId" });
  }

  try {
    const result = await db
      .collection("users")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    res.json({ message: `Користувача з id ${id} видалено` });
  } catch (err) {
    res.status(500).json({ error: "Помилка сервера" });
  }
});

// Отримання категорій
app.get("/api/categories", (req, res) => {
  db.collection("categories")
    .find()
    .toArray()
    .then((categories) => {
      if (categories.length === 0)
        return res.status(404).json({ message: "Категорії не знайдено" });
      res.json(categories);
    })
    .catch((error) =>
      res.status(500).json({ error: "Помилка при отриманні категорій" }),
    );
});

// Отримання меню
app.get("/api/menu_items", (req, res) => {
  db.collection("menu_items")
    .find()
    .toArray()
    .then((menu_items) => {
      if (menu_items.length === 0)
        return res.status(404).json({ message: "Немає страв" });
      res.json(menu_items);
    })
    .catch((error) =>
      res.status(500).json({ error: "Помилка при отриманні меню" }),
    );
});

// Отримання кошика за email користувача
app.get("/api/cart", async (req, res) => {
  const email = req.query.email;

  if (!email) {
    return res.status(400).json({ error: "Email не вказано у запиті" });
  }

  try {
    const user = await db.collection("users").findOne({ email });

    if (!user) {
      return res
        .status(404)
        .json({ message: "Користувача з таким email не знайдено" });
    }

    const userId = user._id;

    const cart = await db.collection("carts").findOne({ user_id: userId });

    if (!cart || !cart.cart_items || cart.cart_items.length === 0) {
      return res
        .status(404)
        .json({ message: "Кошик порожній або не знайдено" });
    }

    res.json(cart);
  } catch (error) {
    console.error("Помилка при отриманні кошика:", error);
    res.status(500).json({ error: "Помилка при отриманні кошика" });
  }
});

// Знаходження користувача
app.get("/api/users/id/:id", async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Невалідний ID користувача" });
  }

  try {
    const user = await db
      .collection("users")
      .findOne({ _id: new ObjectId(id) });

    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    res.status(200).json({
      name: user.name,
      email: user.email,
      phone: user.phone_number,
      address: user.address,
      role: user.role,
    });
  } catch (err) {
    console.error("Помилка при пошуку користувача:", err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

// Додавання позиції в меню
app.post("/api/menu_items/add", async (req, res) => {
  const { name, price, category, ingredients, image_url, is_available } =
    req.body;

  if (!name || !price || !category || !Array.isArray(ingredients)) {
    return res
      .status(400)
      .json({ message: "Будь ласка, заповніть усі обов'язкові поля" });
  }

  const newProduct = {
    name,
    price,
    category,
    ingredients,
    image_url: image_url || "",
    is_available: is_available === undefined ? true : is_available,
  };

  try {
    const result = await db.collection("menu_items").insertOne(newProduct);

    res.status(201).json({
      product_id: result.insertedId,
      name: newProduct.name,
    });
  } catch (err) {
    console.error("Помилка при додаванні товару:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

app.get("/api/cart/add", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "add_to_cart.html"));
});

// Додавання страви в кошик
const mongoose = require("mongoose");

app.post("/api/cart/add", async (req, res) => {
  const { userEmail, itemId, quantity } = req.body;

  if (!userEmail || !itemId || !quantity) {
    return res.status(400).json({ message: "Всі поля обов'язкові" });
  }

  try {
    const user = await db.collection("users").findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    const itemObjectId = new ObjectId(itemId);
    const item = await db
      .collection("menu_items")
      .findOne({ _id: itemObjectId });

    if (!item) {
      return res.status(404).json({ message: "Страву не знайдено" });
    }

    const itemQuantity = parseInt(quantity);
    const totalPrice = item.price * itemQuantity;

    const cartItem = {
      item_id: item._id,
      name: item.name,
      quantity: itemQuantity,
      price: totalPrice,
    };

    await db
      .collection("carts")
      .updateOne(
        { user_id: user._id },
        { $push: { cart_items: cartItem } },
        { upsert: true },
      );

    res.status(201).json({
      message: "Страву додано до кошика",
      item: item.name,
      quantity: itemQuantity,
      unit_price: item.price,
      total_price: totalPrice,
      user: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Помилка при додаванні в кошик:", error);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

app.get("/api/orders/create", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "order.html"));
});

// Створення замовлення
app.post("/api/orders/create", async (req, res) => {
  const { email } = req.body;

  try {
    const user = await db.collection("users").findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    const cart = await db.collection("carts").findOne({ user_id: user._id });
    if (!cart || !cart.cart_items || cart.cart_items.length === 0) {
      return res.status(400).json({ message: "Кошик порожній" });
    }

    const total_price = cart.cart_items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const order = {
      user_id: user._id,
      order_date: new Date(),
      total_price,
      status: "в процесі",
      order_details: cart.cart_items.map((item) => ({
        product_id: item.product_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    };

    const result = await db.collection("orders").insertOne(order);

    res.status(201).json({ _id: result.insertedId, ...order });
  } catch (err) {
    console.error("Помилка при створенні замовлення:", err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

app.get("/api/orders/pay", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "order_pay.html"));
});

// Оплата замовлення
app.post("/api/orders/pay", async (req, res) => {
  const { email, paymentMethod } = req.body;

  try {
    const user = await db.collection("users").findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    // Пошук останнього замовлення зі статусом "в процесі"
    const order = await db.collection("orders").findOne({
      user_id: user._id,
      status: "в процесі",
    });

    if (!order) {
      return res
        .status(404)
        .json({ message: "Активне замовлення не знайдено" });
    }

    // Обчислення загальної суми
    const itemsTotal = order.order_details.reduce((total, item) => {
      return total + item.quantity * item.price;
    }, 0);

    const totalAmount = itemsTotal + (order.tip || 0);

    // Створення запису про оплату
    const payment = {
      order_id: order._id,
      payment_date: new Date(),
      amount: totalAmount,
      payment_status: "оплачено",
      payment_method: paymentMethod,
    };

    await db.collection("payments").insertOne(payment);

    // Оновлення статусу замовлення на "готово"
    await db
      .collection("orders")
      .updateOne({ _id: order._id }, { $set: { status: "готово" } });

    // Очищення кошика користувача
    await db.collection("carts").deleteMany({ user_id: user._id });

    res.status(200).json({ message: "Оплата успішна!" });
  } catch (error) {
    console.error("Помилка при оплаті:", error);
    res.status(500).json({ message: "Помилка при оплаті" });
  }
});

// Написання відгуку
app.post("/api/feedback/add", async (req, res) => {
  const { userEmail, comment, rating } = req.body;

  // Перевірка на наявність обов'язкових полів
  if (!userEmail || !comment || !rating) {
    return res.status(400).json({ message: "Будь ласка, заповніть всі поля." });
  }

  try {
    const user = await db.collection("users").findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено." });
    }

    const feedback = {
      user_id: user._id,
      rating: parseInt(rating),
      comment,
      created_at: new Date(),
      replies: [],
    };

    await db.collection("feedback").insertOne(feedback);

    res.status(201).json({
      message: "Відгук успішно додано!",
      user_id: user._id,
      rating: parseInt(rating),
      comment,
      userEmail,
      created_at: feedback.created_at,
    });
  } catch (err) {
    console.error("Помилка при додаванні відгуку:", err);
    res.status(500).json({ message: "Виникла помилка на сервері." });
  }
});

// Повернення списку клієнтів
app.get("/api/users/client", async (req, res) => {
  try {
    // Знайти всіх користувачів з роллю 'client'
    const users = await db
      .collection("users")
      .find({ role: "client" })
      .toArray();

    if (users.length === 0) {
      return res
        .status(404)
        .json({ message: "Користувачів з такою роллю не знайдено" });
    }

    res.status(200).json(users);
  } catch (err) {
    console.error("Помилка при отриманні користувачів:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

app.get("/api/reservation/add", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "reservation.html"));
});

// Бронювання столику
app.post("/api/reservation/add", async (req, res) => {
  const { userEmail, reservationDate, numPeople } = req.body;

  if (!userEmail || !reservationDate || !numPeople) {
    return res.status(400).json({ message: "Заповніть всі обов'язкові поля" });
  }

  try {
    const user = await db.collection("users").findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: "Користувач не знайдений" });
    }

    // Перевірка, щоб не можна було забронювати на минулий час
    const currentDate = new Date();
    const selectedDate = new Date(reservationDate);
    if (selectedDate <= currentDate) {
      return res.status(400).json({ message: "Ця дата вже пройшла" });
    }

    // Перевірка, чи вже існує бронювання на ту саму дату та час
    const existingReservation = await db.collection("reservations").findOne({
      reservation_date: selectedDate,
    });
    if (existingReservation) {
      return res.status(400).json({ message: "Цей час уже заброньований" });
    }

    // Створення нового бронювання
    const reservation = {
      user_id: user._id,
      reservation_date: selectedDate,
      num_people: parseInt(numPeople),
      status: "готово",
    };

    const result = await db.collection("reservations").insertOne(reservation);

    res.status(201).json({
      reservation_id: result.insertedId,
      reservation_date: selectedDate,
      num_people: reservation.num_people,
    });
  } catch (err) {
    console.error("Помилка при створенні бронювання:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// Отримання меню без певного інгредієнта
app.get("/api/menu_items/filter", (req, res) => {
  const excludeIngredient = req.query.exclude; // отримуємо інгредієнт для виключення з параметрів URL

  if (!excludeIngredient) {
    return res.status(400).json({ error: "Вкажіть продукт" });
  }

  db.collection("menu_items")
    .find({
      // Знаходження документів, у яких ingredients не має excludeIngredient (без врахування регістру).
      ingredients: {
        $not: { $elemMatch: { $regex: excludeIngredient, $options: "i" } },
      },
    })
    .toArray()
    .then((filteredMenuItems) => {
      if (filteredMenuItems.length === 0)
        return res
          .status(404)
          .json({ message: "Меню без заданого інгредієнта не знайдено" });
      res.json(filteredMenuItems);
    })
    .catch((error) =>
      res
        .status(500)
        .json({ error: "Помилка при отриманні відфільтрованого меню" }),
    );
});

// Знаходження користувача за email
app.get("/api/users/email/:email", async (req, res) => {
  const email = req.params.email;

  try {
    const user = await db.collection("users").findOne({ email: email });

    if (!user) {
      return res
        .status(404)
        .json({ message: "Користувача з таким email не знайдено" });
    }

    res.status(200).json({
      name: user.name,
      email: user.email,
      phone: user.phone_number,
      address: user.address,
      role: user.role,
    });
  } catch (err) {
    console.error("Помилка при пошуку користувача:", err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

app.delete("/api/users/delete/email/:email", async (req, res) => {
  const email = req.params.email;

  if (!email) {
    return res.status(400).json({ message: "Email обов'язковий" });
  }

  try {
    const result = await db.collection("users").deleteOne({ email });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    res.json({ message: `Користувача з email ${email} видалено.` });
  } catch (err) {
    console.error("Помилка при видаленні користувача:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});
