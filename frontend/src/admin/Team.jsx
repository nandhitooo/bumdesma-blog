import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { adminApi } from "./api";
import EmptyState from "./components/EmptyState";
import LoadingSkeleton from "./components/LoadingSkeleton";
import Modal from "./components/Modal";
import PageHeader from "./components/PageHeader";
import { useConfirm } from "./components/ConfirmDialog";
import { useToast } from "./components/Toast";
import useSortableOrder from "./useSortableOrder";

const EMPTY_FORM = {
  name: "",
  position: "",
  termLabel: "",
  sortOrder: "0",
  photoUrl: "",
};

function AdminTeam() {
  const { user } = useOutletContext();
  const confirm = useConfirm();
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const fileInput = useRef(null);
  const sortable = useSortableOrder({
    items: members,
    setItems: setMembers,
    endpoint: "/api/admin/team",
    setError,
    setRefreshKey,
    toast,
  });

  useEffect(() => {
    // Editor tanpa hak akses tidak memanggil endpoint admin sama sekali,
    // sehingga tidak ada kedipan pesan 403 sebelum layar penolakan muncul.
    if (user.role !== "admin") return undefined;

    let active = true;
    adminApi("/api/admin/team")
      .then(({ members: rows }) => {
        if (active) {
          setMembers(rows);
          setLoading(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [refreshKey, user.role]);

  if (user.role !== "admin") {
    return (
      <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">
        Akses ditolak. Pengelolaan pengurus hanya tersedia untuk admin.
      </p>
    );
  }

  const setField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError("");
  };

  const uploadImage = async (file) => {
    const data = new FormData();
    data.append("image", file);
    data.append("category", "team");
    const result = await adminApi("/api/admin/upload", {
      method: "POST",
      body: data,
    });
    return result.url;
  };

  const pickPhoto = async (event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      setField("photoUrl", await uploadImage(file));
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const path = editingId
        ? `/api/admin/team/${editingId}`
        : "/api/admin/team";
      await adminApi(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify({
          name: form.name,
          position: form.position,
          termLabel: form.termLabel,
          sortOrder: form.sortOrder,
          photoUrl: form.photoUrl || null,
        }),
      });
      toast.show(editingId ? "Data pengurus diperbarui." : "Pengurus ditambahkan.");
      resetForm();
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message);
      toast.show(requestError.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (member) => {
    setForm({
      name: member.name,
      position: member.position,
      termLabel: member.termLabel || "",
      sortOrder: String(member.sortOrder),
      photoUrl: member.photoUrl || "",
    });
    setEditingId(member.id);
    setError("");
  };

  const deleteMember = async (member) => {
    const confirmed = await confirm({
      title: "Hapus pengurus ini?",
      message:
        "Nama dan jabatannya akan hilang dari halaman publik Pengurus. Tindakan ini tidak bisa dibatalkan.",
      detail: member.name,
      confirmLabel: "Hapus pengurus",
    });
    if (!confirmed) return;

    setError("");
    try {
      await adminApi(`/api/admin/team/${member.id}`, { method: "DELETE" });
      toast.show("Pengurus berhasil dihapus.");
      if (editingId === member.id) resetForm();
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message);
      toast.show(requestError.message, "error");
    }
  };

  const formElement = (
    <form
      onSubmit={submit}
      className={`${
        editingId ? "" : "mb-7 rounded-3xl bg-white p-5 shadow-sm sm:p-7"
      } grid grid-cols-1 gap-5 md:grid-cols-2`}
    >
      <div className="md:col-span-2">
        <span className="mb-2 block font-bold text-gray-700">Foto</span>
        <div className="mb-3 aspect-[4/3] w-full max-w-xs overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
          {form.photoUrl ? (
            <img
              src={form.photoUrl}
              alt="Pratinjau foto pengurus"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-4xl text-green-700">
              <i className="fa-solid fa-user-tie" aria-hidden="true"></i>
            </div>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={pickPhoto}
          className="sr-only"
          aria-label="Unggah foto pengurus"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="min-h-[44px] rounded-xl bg-green-50 px-4 py-3 font-bold text-green-800 hover:bg-green-100 disabled:opacity-60"
          >
            {uploading ? "Mengunggah..." : "Pilih foto"}
          </button>
          {form.photoUrl && (
            <button
              type="button"
              onClick={() => setField("photoUrl", "")}
              className="min-h-[44px] rounded-xl px-4 py-3 font-bold text-red-700 hover:bg-red-50"
            >
              Hapus pilihan
            </button>
          )}
          <span className="text-sm text-gray-500">
            JPG, PNG, WebP. Maksimal 2 MB.
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="team-name"
          className="mb-2 block font-bold text-gray-700"
        >
          Nama
        </label>
        <input
          id="team-name"
          required
          maxLength={150}
          value={form.name}
          onChange={(event) => setField("name", event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-gray-200 px-4 py-3 text-base outline-none focus:border-green-700"
        />
      </div>

      <div>
        <label
          htmlFor="team-position"
          className="mb-2 block font-bold text-gray-700"
        >
          Jabatan
        </label>
        <input
          id="team-position"
          required
          maxLength={150}
          value={form.position}
          onChange={(event) => setField("position", event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-gray-200 px-4 py-3 text-base outline-none focus:border-green-700"
        />
      </div>

      <div>
        <label
          htmlFor="team-term"
          className="mb-2 block font-bold text-gray-700"
        >
          Masa bakti
        </label>
        <input
          id="team-term"
          maxLength={50}
          placeholder="mis. 2023–2028"
          value={form.termLabel}
          onChange={(event) => setField("termLabel", event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-gray-200 px-4 py-3 text-base outline-none focus:border-green-700"
        />
      </div>

      <div>
        <label
          htmlFor="team-sort"
          className="mb-2 block font-bold text-gray-700"
        >
          Urutan
        </label>
        <input
          id="team-sort"
          type="number"
          min={0}
          max={9999}
          step={1}
          value={form.sortOrder}
          onChange={(event) => setField("sortOrder", event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-gray-200 px-4 py-3 text-base outline-none focus:border-green-700"
        />
        <p className="mt-1 text-xs text-gray-500">
          Angka kecil tampil lebih dulu.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:col-span-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="min-h-[44px] w-full rounded-xl bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-60 sm:w-auto"
        >
          {saving
            ? "Menyimpan..."
            : editingId
              ? "Simpan perubahan"
              : "Tambah pengurus"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            className="min-h-[44px] w-full rounded-xl bg-gray-100 px-5 py-3 font-bold text-gray-700 hover:bg-gray-200 sm:w-auto"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );

  return (
    <section className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Situs"
        title="Pengurus"
        description="Atur susunan pengurus yang tampil di halaman publik Pengurus, termasuk urutan tampilnya."
      />

      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {editingId ? (
        <Modal title="Ubah data pengurus" error={error} onClose={resetForm}>
          {formElement}
        </Modal>
      ) : (
        formElement
      )}

      <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
        {loading ? (
          <LoadingSkeleton rows={3} label="Memuat pengurus..." />
        ) : members.length ? (
          <ul className="divide-y divide-gray-100">
            {members.map((member) => (
              <li
                key={member.id}
                onDragOver={sortable.handleDragOver}
                onDrop={(event) => sortable.handleDrop(event, member.id)}
                className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-7"
              >
                <button
                  type="button"
                  draggable={!sortable.saving}
                  disabled={sortable.saving}
                  onDragStart={(event) =>
                    sortable.handleDragStart(event, member.id)
                  }
                  onDragEnd={sortable.handleDragEnd}
                  onKeyDown={(event) =>
                    sortable.handleKeyDown(event, member.id)
                  }
                  aria-label={`Geser urutan pengurus: ${member.name}`}
                  aria-keyshortcuts="ArrowUp ArrowDown"
                  title="Seret untuk mengubah urutan, atau tekan panah atas/bawah"
                  className="grid h-11 w-8 shrink-0 cursor-grab place-items-center rounded-lg text-gray-500 hover:bg-gray-100 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <i className="fa-solid fa-grip-vertical" aria-hidden="true"></i>
                </button>
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  {member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={`Foto ${member.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl text-green-700">
                      <i className="fa-solid fa-user-tie" aria-hidden="true"></i>
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="break-words font-bold text-gray-900">{member.name}</p>
                  <p className="mt-1 break-words text-sm text-gray-600">
                    {member.position}
                    {member.termLabel ? ` • ${member.termLabel}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Urutan: {member.sortOrder}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(member)}
                    disabled={sortable.saving}
                    className="min-h-[44px] rounded-lg bg-gray-100 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-200"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMember(member)}
                    disabled={sortable.saving}
                    className="min-h-[44px] rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-100"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon="people-group"
            title="Belum ada pengurus"
            description="Tambahkan nama dan jabatan agar halaman Pengurus menampilkan struktur organisasi."
          />
        )}
      </div>
    </section>
  );
}

export default AdminTeam;

