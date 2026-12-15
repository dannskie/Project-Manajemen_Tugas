export const DEADLINE_OPTIONS = ["H-1", "H-3", "H-7", "H-14"];

export const COURSE_OPTIONS = [
  "Pemrograman Web",
  "Penjaminan Mutu Perangkat Lunak",
  "Pemrograman Perangkat Bergerak",
  "Proyek Tingkat",
];

// 1. Transformasi data mentah dari API menjadi struktur tugas aplikasi
export function formatApiTodosToTasks(apiData) {
  if (!Array.isArray(apiData)) return [];

  return apiData.map((item, index) => ({
    id: item?.id ?? index + 1,
    judul: `Modul Tugas #${item?.id ?? index + 1}: ${item?.title || "Tanpa Judul"}`,
    mataKuliah: COURSE_OPTIONS[index % COURSE_OPTIONS.length],
    deadline: DEADLINE_OPTIONS[index % DEADLINE_OPTIONS.length],
    deskripsi: item?.completed
      ? "Status sinkronisasi API: Referensi tugas telah diverifikasi."
      : "Status sinkronisasi API: Tugas aktif dari server, segera kerjakan.",
  }));
}

// 2. Validasi input tugas sebelum dikirim ke API (POST)
export function validateTaskInput(taskData) {
  if (!taskData || typeof taskData !== "object") {
    return { isValid: false, error: "Data tugas tidak valid." };
  }

  const { judul, mataKuliah, deadline } = taskData;

  if (typeof judul !== "string" || judul.trim().length === 0) {
    return { isValid: false, error: "Judul tugas tidak boleh kosong." };
  }

  if (judul.trim().length < 3) {
    return { isValid: false, error: "Judul tugas minimal 3 karakter." };
  }

  if (typeof mataKuliah !== "string" || mataKuliah.trim().length === 0) {
    return { isValid: false, error: "Mata kuliah tidak boleh kosong." };
  }

  if (!DEADLINE_OPTIONS.includes(deadline)) {
    return { isValid: false, error: "Kategori deadline tidak valid." };
  }

  return { isValid: true, error: null };
}

// 3. Filter daftar tugas berdasarkan pencarian & kategori deadline
export function filterTasks(tasks, searchQuery = "", selectedDeadline = "ALL") {
  if (!Array.isArray(tasks)) return [];

  const normalizedQuery =
    typeof searchQuery === "string" ? searchQuery.trim().toLowerCase() : "";

  return tasks.filter((task) => {
    const matchesDeadline =
      selectedDeadline === "ALL" ||
      !selectedDeadline ||
      task.deadline === selectedDeadline;

    const judulText = typeof task.judul === "string" ? task.judul.toLowerCase() : "";
    const matkulText =
      typeof task.mataKuliah === "string" ? task.mataKuliah.toLowerCase() : "";

    const matchesQuery =
      normalizedQuery === "" ||
      judulText.includes(normalizedQuery) ||
      matkulText.includes(normalizedQuery);

    return matchesDeadline && matchesQuery;
  });
}