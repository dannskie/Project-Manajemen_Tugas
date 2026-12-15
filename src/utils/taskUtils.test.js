import { describe, it, expect } from "vitest";
import {
  formatApiTodosToTasks,
  validateTaskInput,
  filterTasks,
} from "./taskUtils";

describe("formatApiTodosToTasks", () => {
  it("mengubah data mentah API menjadi format tugas aplikasi dengan benar (happy path)", () => {
    // Arrange
    const rawApiData = [
      { id: 1, title: "Setup Vite", completed: true },
      { id: 2, title: "Buat Unit Test", completed: false },
    ];

    // Act
    const result = formatApiTodosToTasks(rawApiData);

    // Assert
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      id: 1,
      judul: "Modul Tugas #1: Setup Vite",
      mataKuliah: "Pemrograman Web",
      deadline: "H-1",
      deskripsi: "Status sinkronisasi API: Referensi tugas telah diverifikasi.",
    });
    expect(result[1].deadline).toBe("H-3");
    expect(result[1].deskripsi).toContain("Tugas aktif dari server");
  });

  it("mengulang siklus deadline dan mata kuliah saat data lebih dari 4 item (edge case)", () => {
    // Arrange
    const rawApiData = Array.from({ length: 5 }, (_, i) => ({
      id: i + 1,
      title: `Item ${i + 1}`,
      completed: false,
    }));

    // Act
    const result = formatApiTodosToTasks(rawApiData);

    // Assert
    expect(result[4].deadline).toBe("H-1");
    expect(result[4].mataKuliah).toBe("Pemrograman Web");
  });

  it("mengembalikan array kosong jika data dari API kosong (edge case)", () => {
    // Arrange
    const rawApiData = [];

    // Act
    const result = formatApiTodosToTasks(rawApiData);

    // Assert
    expect(result).toEqual([]);
  });

  it("mengembalikan array kosong tanpa crash jika input bukan array (invalid input)", () => {
    // Arrange
    const invalidData = null;

    // Act
    const result = formatApiTodosToTasks(invalidData);

    // Assert
    expect(result).toEqual([]);
  });
});

describe("validateTaskInput", () => {
  it("mengembalikan valid untuk objek tugas lengkap dan sesuai aturan (happy path)", () => {
    // Arrange
    const taskData = {
      judul: "Tugas Bab 12 Testing",
      mataKuliah: "Pemrograman Web",
      deadline: "H-1",
    };

    // Act
    const result = validateTaskInput(taskData);

    // Assert
    expect(result).toEqual({ isValid: true, error: null });
  });

  it("menolak judul kosong atau hanya berisi spasi (edge case)", () => {
    // Arrange
    const taskData = {
      judul: "    ",
      mataKuliah: "Pemrograman Web",
      deadline: "H-3",
    };

    // Act
    const result = validateTaskInput(taskData);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.error).toBe("Judul tugas tidak boleh kosong.");
  });

  it("menolak judul yang kurang dari 3 karakter (edge case)", () => {
    // Arrange
    const taskData = {
      judul: "QA",
      mataKuliah: "Penjaminan Mutu Perangkat Lunak",
      deadline: "H-7",
    };

    // Act
    const result = validateTaskInput(taskData);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.error).toBe("Judul tugas minimal 3 karakter.");
  });

  it("menolak kategori deadline di luar daftar yang diizinkan (invalid input)", () => {
    // Arrange
    const taskData = {
      judul: "Presentasi Akhir",
      mataKuliah: "Proyek Tingkat",
      deadline: "H-30",
    };

    // Act
    const result = validateTaskInput(taskData);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.error).toBe("Kategori deadline tidak valid.");
  });
});

describe("filterTasks", () => {
  const sampleTasks = [
    {
      id: 1,
      judul: "Modul Tugas #1: Integrasi React",
      mataKuliah: "Pemrograman Web",
      deadline: "H-1",
    },
    {
      id: 2,
      judul: "Modul Tugas #2: Blackbox Testing",
      mataKuliah: "Penjaminan Mutu Perangkat Lunak",
      deadline: "H-3",
    },
    {
      id: 3,
      judul: "Modul Tugas #3: Widget Flutter",
      mataKuliah: "Pemrograman Perangkat Bergerak",
      deadline: "H-1",
    },
  ];

  it("memfilter tugas berdasarkan kata kunci judul dan deadline secara tepat (happy path)", () => {
    // Arrange
    const query = "react";
    const deadline = "H-1";

    // Act
    const result = filterTasks(sampleTasks, query, deadline);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it("mencocokkan kata kunci pada nama mata kuliah tanpa peka huruf kapital dan spasi (edge case)", () => {
    // Arrange
    const query = "  PERANGKAT BERGERAK ";
    const deadline = "ALL";

    // Act
    const result = filterTasks(sampleTasks, query, deadline);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it("mengembalikan array kosong jika tidak ada tugas yang cocok (edge case)", () => {
    // Arrange
    const query = "Skripsi";
    const deadline = "H-14";

    // Act
    const result = filterTasks(sampleTasks, query, deadline);

    // Assert
    expect(result).toEqual([]);
  });

  it("mengembalikan array kosong tanpa crash jika daftar tugas undefined (invalid input)", () => {
    // Arrange
    const invalidTasks = undefined;

    // Act
    const result = filterTasks(invalidTasks, "react", "ALL");

    // Assert
    expect(result).toEqual([]);
  });
});