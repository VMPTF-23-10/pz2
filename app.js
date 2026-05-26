const { useEffect, useState } = React;

const STORAGE_KEY = "pz2-reviews";

const defaultReviews = [
  {
    id: 1,
    title: "Бездротові навушники Sonic X2",
    category: "Техніка",
    author: "Марина",
    rating: 5,
    qualityIssue: false,
    text: "Чистий звук, швидке підключення і зручний кейс.",
  },
  {
    id: 2,
    title: "Сервіс доставки FreshBox",
    category: "Послуги",
    author: "Олег",
    rating: 2,
    qualityIssue: true,
    text: "Замовлення запізнилося, частина продуктів була пошкоджена.",
  },
  {
    id: 3,
    title: "Кавоварка Aroma Mini",
    category: "Побут",
    author: "Ірина",
    rating: 4,
    qualityIssue: false,
    text: "Компактна, проста в очищенні, але трохи шумна.",
  },
];

function App() {
  const [reviews, setReviews] = useState(defaultReviews);
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [form, setForm] = useState({
    title: "",
    category: "Техніка",
    author: "",
    rating: 5,
    qualityIssue: false,
    text: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setReviews(JSON.parse(saved));
        return;
      } catch (error) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    fetch("data/reviews.json")
      .then((response) => response.json())
      .then((data) => {
        setReviews(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      })
      .catch(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultReviews));
      });
  }, []);

  function saveReviews(nextReviews) {
    setReviews(nextReviews);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReviews));
  }

  function changeForm(event) {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm({ ...form, [event.target.name]: value });
  }

  function addReview(event) {
    event.preventDefault();

    const newReview = {
      id: Date.now(),
      title: form.title.trim(),
      category: form.category,
      author: form.author.trim(),
      rating: Number(form.rating),
      qualityIssue: form.qualityIssue,
      text: form.text.trim(),
    };

    if (!newReview.title || !newReview.author || !newReview.text) return;

    saveReviews([newReview, ...reviews]);
    setForm({
      title: "",
      category: "Техніка",
      author: "",
      rating: 5,
      qualityIssue: false,
      text: "",
    });
  }

  function deleteReview(id) {
    saveReviews(reviews.filter((review) => review.id !== id));
  }

  let visibleReviews = reviews.filter((review) => {
    if (filter === "positive") return review.rating >= 4;
    if (filter === "issues") return review.qualityIssue;
    return true;
  });

  visibleReviews = [...visibleReviews].sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "title") return a.title.localeCompare(b.title, "uk");
    return b.id - a.id;
  });

  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length
    : 0;
  const badCount = reviews.filter((review) => review.qualityIssue).length;
  const ratings = [5, 4, 3, 2, 1];
  const categories = [...new Set(reviews.map((review) => review.category))];

  return (
    <div className="app-shell">
      <header className="page-header">
        <p className="eyebrow">Рівні 3-4 · Завдання 7 та 3</p>
        <h1>Відгуки та візуалізація</h1>
      </header>

      <nav className="task-tabs" aria-label="Вибір реалізації завдань">
        <a className="task-tab" href="level1-weather/">
          <span>Рівень 1</span>
          <small>Прогноз погоди</small>
        </a>
        <a className="task-tab" href="level2-json-generator/generator.html">
          <span>Рівень 2</span>
          <small>Генератор JSON</small>
        </a>
        <a className="task-tab active" href="./">
          <span>Рівні 3-4</span>
          <small>Відгуки та візуалізація</small>
        </a>
      </nav>

      <section className="dashboard" aria-label="Статистика">
        <article className="stat-card">
          <span>Усього відгуків</span>
          <strong>{reviews.length}</strong>
        </article>
        <article className="stat-card">
          <span>Середня оцінка</span>
          <strong>{average.toFixed(1)}</strong>
        </article>
        <article className="stat-card">
          <span>Позначено як неякісне</span>
          <strong>{badCount}</strong>
        </article>
      </section>

      <section className="layout">
        <form className="panel form-panel" onSubmit={addReview}>
          <h2>Новий відгук</h2>

          <label>
            Назва товару або послуги
            <input
              name="title"
              value={form.title}
              onChange={changeForm}
              placeholder="Наприклад, сервіс доставки"
              required
            />
          </label>

          <label>
            Категорія
            <select name="category" value={form.category} onChange={changeForm}>
              {["Техніка", "Побут", "Послуги", "Їжа", "Інше"].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            Автор
            <input
              name="author"
              value={form.author}
              onChange={changeForm}
              placeholder="Ваше ім'я"
              required
            />
          </label>

          <label>
            Оцінка
            <input
              name="rating"
              type="range"
              min="1"
              max="5"
              value={form.rating}
              onChange={changeForm}
            />
            <span className="range-value">{form.rating}/5</span>
          </label>

          <label className="check-row">
            <input
              name="qualityIssue"
              type="checkbox"
              checked={form.qualityIssue}
              onChange={changeForm}
            />
            <span>Позначити як неякісний товар або послугу</span>
          </label>

          <label>
            Рецензія
            <textarea
              name="text"
              value={form.text}
              onChange={changeForm}
              rows="5"
              placeholder="Опишіть враження"
              required
            />
          </label>

          <button type="submit">Додати відгук</button>
        </form>

        <div className="content-stack">
          <section className="panel tools">
            <h2>Відгуки</h2>
            <div className="tool-row">
              <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Фільтр">
                <option value="all">Усі</option>
                <option value="positive">Позитивні</option>
                <option value="issues">Неякісні</option>
              </select>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Сортування">
                <option value="newest">Спочатку нові</option>
                <option value="rating">За оцінкою</option>
                <option value="title">За назвою</option>
              </select>
            </div>
          </section>

          <section className="review-list">
            {visibleReviews.map((review) => (
              <article className={"review-card" + (review.qualityIssue ? " issue" : "")} key={review.id}>
                <h3>{review.title}</h3>
                <p className="meta">
                  {review.category} · {review.author}
                </p>
                <p className="review-text">{review.text}</p>
                <div className="review-footer">
                  <strong>{review.rating}/5</strong>
                  {review.qualityIssue && <span className="badge">Неякісне</span>}
                  <button type="button" className="ghost" onClick={() => deleteReview(review.id)}>
                    Видалити
                  </button>
                </div>
              </article>
            ))}
          </section>
        </div>
      </section>

      <section className="visuals">
        <div className="panel">
          <h2>Діаграма оцінок</h2>
          {ratings.map((rating) => {
            const count = reviews.filter((review) => Number(review.rating) === rating).length;
            const width = reviews.length ? (count / reviews.length) * 100 : 0;

            return (
              <div className="bar-row" key={rating}>
                <span>{rating}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: width + "%" }}></div>
                </div>
                <b>{count}</b>
              </div>
            );
          })}
        </div>

        <div className="panel">
          <h2>Таблиця за категоріями</h2>
          <table>
            <thead>
              <tr>
                <th>Категорія</th>
                <th>Кількість</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category}>
                  <td>{category}</td>
                  <td>{reviews.filter((review) => review.category === category).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
