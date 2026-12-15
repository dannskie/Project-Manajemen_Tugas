import { useState, useEffect, useMemo, useCallback } from "react";
import Header from "./components/Header";
import TaskSummary from "./components/TaskSummary";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import {
  DEADLINE_OPTIONS,
  formatApiTodosToTasks,
  validateTaskInput,
  filterTasks,
} from "./utils/taskUtils";
import { useDebounce } from "./hooks/useDebounce";
import "./App.css";
import AiTaskAssistant from "./components/AiTaskAssistant.jsx";

const API_URL = "https://jsonplaceholder.typicode.com/todos";
const PAGE_SIZE = 4;

function App() {
  const [aiDraft, setAiDraft] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [fetchStatus, setFetchStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State untuk optimisasi pencarian (debounced), filter, dan pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDeadline, setSelectedDeadline] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Optimisasi 1: Debounce input pencarian selama 300ms
  const debouncedSearch = useDebounce(searchQuery, 300);

  const fetchTasksFromAPI = useCallback(async (customUrl = API_URL) => {
    setFetchStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch(`${customUrl}?_limit=6`);
      if (!response.ok) {
        throw new Error(
          `Gagal memuat data dari server (Status HTTP: ${response.status})`
        );
      }

      const data = await response.json();
      const formattedTasks = formatApiTodosToTasks(data);

      setTasks(formattedTasks);
      setVisibleCount(PAGE_SIZE);
      setFetchStatus("success");
    } catch (error) {
      setErrorMessage(
        error.message || "Terjadi gangguan jaringan saat menghubungi server API."
      );
      setFetchStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchTasksFromAPI();
  }, [fetchTasksFromAPI]);

  // Optimisasi 2: useCallback agar referensi handler stabil saat re-render
  const handleAddTask = useCallback(async (newTaskData) => {
    const validation = validateTaskInput(newTaskData);
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTaskData.judul,
          course: newTaskData.mataKuliah,
          deadline: newTaskData.deadline,
          description: newTaskData.deskripsi,
          completed: false,
          userId: 1,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengirim data tugas baru ke API.");
      }

      const result = await response.json();

      const createdTask = {
        ...newTaskData,
        id: Date.now() + (result.id || 0),
      };

      setTasks((prevTasks) => [createdTask, ...prevTasks]);
    } catch (error) {
      alert("Error POST API: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleDeleteTask = useCallback((id) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }, []);

  const handleClearAll = useCallback(() => {
    setTasks([]);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleDeadlineChange = useCallback((e) => {
    setSelectedDeadline(e.target.value);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  }, []);

  // Optimisasi 2: useMemo untuk mencegah filter ulang yang tidak perlu
  const filteredTasks = useMemo(
    () => filterTasks(tasks, debouncedSearch, selectedDeadline),
    [tasks, debouncedSearch, selectedDeadline]
  );

  // Optimisasi 3: Pagination (batasi jumlah item yang dirender ke DOM sekaligus)
  const visibleTasks = useMemo(
    () => filteredTasks.slice(0, visibleCount),
    [filteredTasks, visibleCount]
  );

  return (
    <div className="app-container">
      <Header
        title="Manajemen Tugas Semester Ini"
        subtitle="Semangatt Mengerjakan tugas tugas yang adaa!!"
      />
      <section className="api-control-bar">
        <div className="api-info">
          <span className="api-badge">Sumber API</span>
          <code>GET & POST https://jsonplaceholder.typicode.com/todos</code>
        </div>
        <div className="api-actions">
          <button
            type="button"
            className="btn-sim"
            onClick={() => fetchTasksFromAPI(API_URL)}
          >
            Muat Ulang API
          </button>
          <button
            type="button"
            className="btn-sim"
            onClick={() => setFetchStatus("loading")}
          >
            Simulasi Loading
          </button>
          <button
            type="button"
            className="btn-sim danger"
            onClick={() =>
              fetchTasksFromAPI(
                "https://jsonplaceholder.typicode.com/endpoint-salah-404"
              )
            }
          >
            Simulasi Error
          </button>
        </div>
      </section>

      <main className="main-content">
        <TaskSummary tasks={tasks} />
        <AiTaskAssistant onApplyDraft={setAiDraft} />
        <TaskForm
          onAddTask={handleAddTask}
          isSubmitting={isSubmitting}
          draftData={aiDraft}
        />

        {fetchStatus === "loading" && (
          <div className="api-state-box loading-box">
            <div className="spinner"></div>
            <h3>Sedang memuat daftar tugas dari server API...</h3>
            <p>
              Mohon tunggu sebentar, aplikasi sedang mengambil data secara
              asinkron.
            </p>
          </div>
        )}

        {fetchStatus === "error" && (
          <div className="api-state-box error-box">
            <h3>Gagal Mengambil Data dari API!</h3>
            <p className="error-detail">{errorMessage}</p>
            <button
              type="button"
              className="btn-retry"
              onClick={() => fetchTasksFromAPI(API_URL)}
            >
              Coba Lagi
            </button>
          </div>
        )}

        {fetchStatus === "success" && (
          <>
            <section className="filter-bar">
              <input
                type="text"
                className="filter-search-input"
                placeholder="Cari judul tugas atau mata kuliah..."
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <select
                className="filter-deadline-select"
                value={selectedDeadline}
                onChange={handleDeadlineChange}
                aria-label="Filter kategori deadline"
              >
                <option value="ALL">Semua Deadline</option>
                {DEADLINE_OPTIONS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </section>

            <TaskList
              tasks={visibleTasks}
              onDeleteTask={handleDeleteTask}
              onClearAll={handleClearAll}
            />

            {visibleCount < filteredTasks.length && (
              <div className="load-more-container">
                <button
                  type="button"
                  className="btn-load-more"
                  onClick={handleLoadMore}
                >
                  Muat Lebih Banyak ({filteredTasks.length - visibleCount}{" "}
                  tersisa)
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;