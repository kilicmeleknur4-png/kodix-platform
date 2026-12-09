"use client";

import { useCeviri } from "@/app/ceviri";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "./course.module.css";

type LessonKind = "video" | "quiz" | "proje";

type Lesson = {
  id: string;
  title: string;
  duration: string;
  kind: LessonKind;
  preview?: boolean;
  videoUrl?: string;
};

type Module = {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
};

type Resource = {
  type: string;
  title: string;
  href: string;
  size?: string;
};

export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  rating: number;
  students: number;
  price: number;
  updated: string;
  learn: string[];
  requirements: string[];
  modules: Module[];
  resources: Resource[];
};

type Instructor = {
  slug: string;
  name: string;
  initials: string;
  role: string;
  accent: string;
};

type Props = {
  course: Course;
  instructor: Instructor;
};

type Note = {
  id: string;
  lessonId: string;
  text: string;
};

type Tab = "genel" | "notlar" | "kaynaklar";

const KIND_LABEL: Record<LessonKind, string> = {
  video: "Video",
  quiz: "Test",
  proje: "Proje",
};

function allLessons(course: Course) {
  return course.modules.flatMap((module) => module.lessons);
}

function toSeconds(duration: string) {
  const parts = duration.split(":").map(Number);

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }

  return Number(parts[0]) || 0;
}

function courseSeconds(course: Course) {
  return allLessons(course).reduce(
    (total, lesson) => total + toSeconds(lesson.duration),
    0,
  );
}

function formatTotal(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours} saat ${minutes} dk`;
  }

  return `${minutes} dk`;
}

export default function CourseLearn({
  course,
  instructor,
}: Props) {
  const t = useCeviri();
  const flat = useMemo(() => allLessons(course), [course]);

  const storageKey = `kurs:${course.slug}`;

  const firstLesson = flat[0];
  const firstModule = course.modules[0];

  const [active, setActive] = useState(
    firstLesson?.id ?? "",
  );

  const [done, setDone] = useState<string[]>([]);

  const [open, setOpen] = useState<string[]>(
    firstModule ? [firstModule.id] : [],
  );

  const [tab, setTab] = useState<Tab>("genel");

  const [notes, setNotes] = useState<Note[]>([]);

  const [draft, setDraft] = useState("");

  const [ready, setReady] = useState(false);

  /* =====================================================
     KAYITLI İLERLEMEYİ OKU
  ===================================================== */

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);

      if (raw) {
        const saved = JSON.parse(raw);

        if (Array.isArray(saved.done)) {
          setDone(saved.done);
        }

        if (Array.isArray(saved.notes)) {
          setNotes(saved.notes);
        }

        if (
          typeof saved.active === "string" &&
          flat.some((lesson) => lesson.id === saved.active)
        ) {
          setActive(saved.active);

          const module = course.modules.find((item) =>
            item.lessons.some(
              (lesson) => lesson.id === saved.active,
            ),
          );

          if (module) {
            setOpen([module.id]);
          }
        }
      }
    } catch {
      // localStorage kullanılamıyorsa devam et
    }

    setReady(true);
  }, [storageKey, flat, course.modules]);

  /* =====================================================
     İLERLEMEYİ KAYDET
  ===================================================== */

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          done,
          notes,
          active,
        }),
      );
    } catch {
      // kayıt yapılamazsa sessizce devam et
    }
  }, [ready, storageKey, done, notes, active]);

  /* =====================================================
     AKTİF DERS
  ===================================================== */

  const index = flat.findIndex(
    (lesson) => lesson.id === active,
  );

  const safeIndex = index >= 0 ? index : 0;

  const lesson = flat[safeIndex] ?? firstLesson;

  const moduleOfActive =
    course.modules.find((module) =>
      module.lessons.some(
        (item) => item.id === active,
      ),
    ) ?? firstModule;

  const isDone = active
    ? done.includes(active)
    : false;

  const pct =
    flat.length > 0
      ? Math.round((done.length / flat.length) * 100)
      : 0;

  /* =====================================================
     DERS SEÇ
  ===================================================== */

  const select = (id: string) => {
    setActive(id);

    const module = course.modules.find((item) =>
      item.lessons.some((lessonItem) => lessonItem.id === id),
    );

    if (module && !open.includes(module.id)) {
      setOpen((current) => [...current, module.id]);
    }
  };

  /* =====================================================
     MODÜL AÇ / KAPAT
  ===================================================== */

  const toggleModule = (id: string) => {
    setOpen((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  /* =====================================================
     TAMAMLA VE SONRAKİ DERSE GEÇ
  ===================================================== */

  const completeAndNext = () => {
    if (!active) return;

    if (!isDone) {
      setDone((current) => [...current, active]);
    }

    if (safeIndex < flat.length - 1) {
      select(flat[safeIndex + 1].id);
    }
  };

  /* =====================================================
     TAMAMLANMADI YAP
  ===================================================== */

  const undo = () => {
    if (!active) return;

    setDone((current) =>
      current.filter((id) => id !== active),
    );
  };

  /* =====================================================
     NOT EKLE
  ===================================================== */

  const addNote = () => {
    const text = draft.trim();

    if (!text || !active) return;

    setNotes((current) => [
      {
        id: String(Date.now()),
        lessonId: active,
        text,
      },
      ...current,
    ]);

    setDraft("");
  };

  const lessonTitle = (id: string) =>
    flat.find((item) => item.id === id)?.title ?? "";

  const lessonNotes = notes.filter(
    (note) => note.lessonId === active,
  );

  return (
    <main
      className={styles.page}
      style={
        {
          "--accent": instructor.accent,
        } as React.CSSProperties
      }
    >
      <div className={styles.wrap}>
        {/* =================================================
            ÜST BİLGİ
        ================================================= */}

        <header className={styles.head}>
          <div className={styles.headMain}>
            <p className={styles.path}>
              <Link href="/kurslar">{t("~/kurslar")}</Link>
              /{t(course.slug)}
            </p>

            <h1 className={styles.title}>
              {t(course.title)}
            </h1>

            <p className={styles.subtitle}>
              {t(course.subtitle)}
            </p>

            <ul className={styles.meta}>
              <li className={styles.chip}>
                {t(course.category)}
              </li>

              <li className={styles.chip}>
                {t(course.level)}
              </li>

              <li>
                ★ {t(course.rating.toFixed(1))}
              </li>

              <li>
                {t(course.students.toLocaleString("tr-TR"))}{" "}
                {t("öğrenci")}
              </li>

              <li>{t(flat.length)} {t("ders")}</li>

              <li>
                {t(formatTotal(courseSeconds(course)))}
              </li>

              <li>
                {t("Güncelleme:")}{" "}{t(course.updated)}
              </li>
            </ul>

            <Link
              href={`/egitmenler/${instructor.slug}`}
              className={styles.teacher}
            >
              <span className={styles.avatar}>
                {t(instructor.initials)}
              </span>

              <span>
                <strong>{t(instructor.name)}</strong>
                <small>{t(instructor.role)}</small>
              </span>
            </Link>
          </div>

          <div className={styles.buy}>
            <p className={styles.price}>
              ₺{t(course.price.toLocaleString("tr-TR"))}
            </p>

            <button
              type="button"
              className={styles.btnPrimary}
            >
              {t("Sepete ekle")}
            </button>

            <button
              type="button"
              className={styles.btnGhost}
            >
              {t("Favorilere ekle")}
            </button>
          </div>
        </header>

        {/* =================================================
            OYNATICI + MÜFREDAT
        ================================================= */}

        <div className={styles.layout}>
          <section
            className={styles.main}
            aria-label={t("Ders")}
          >
            {/* OYNATICI */}

            <div className={styles.player}>
              {lesson?.videoUrl ? (
                <iframe
                  src={lesson.videoUrl}
                  title={t(lesson.title)}
                  allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className={styles.placeholder}>
                  <span className={styles.lessonCount}>
                    {t("Ders")}{" "}{t(safeIndex + 1)} / {t(flat.length)}
                  </span>

                  <button
                    type="button"
                    className={styles.play}
                    aria-label={t("Videoyu oynat")}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="28"
                      height="28"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 5v14l11-7z"
                        fill="currentColor"
                      />
                    </svg>
                  </button>

                  <p className={styles.hint}>
                    {t("// video alanı: derse videoUrl ekleyince burada oynar")}
                  </p>
                </div>
              )}
            </div>

            {/* DERS BİLGİSİ */}

            {lesson && (
              <div className={styles.lessonBar}>
                <div>
                  <p className={styles.crumb}>
                    {t(moduleOfActive?.title)}
                  </p>

                  <h2 className={styles.lessonTitle}>
                    {t(lesson.title)}
                  </h2>
                </div>

                <div className={styles.controls}>
                  <button
                    type="button"
                    className={styles.btnGhost}
                    disabled={safeIndex === 0}
                    onClick={() => {
                      if (safeIndex > 0) {
                        select(
                          flat[safeIndex - 1].id,
                        );
                      }
                    }}
                  >
                    {t("Önceki")}
                  </button>

                  {isDone && (
                    <button
                      type="button"
                      className={styles.btnGhost}
                      onClick={undo}
                    >
                      {t("Tamamlanmadı yap")}
                    </button>
                  )}

                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={completeAndNext}
                  >
                    {t(safeIndex === flat.length - 1
                      ? "Kursu bitir"
                      : isDone
                        ? "Sonraki ders"
                        : "Tamamla ve devam et")}
                  </button>
                </div>
              </div>
            )}

            {/* =================================================
                SEKME MENÜSÜ
            ================================================= */}

            <div
              className={styles.tabs}
              role="tablist"
              aria-label={t("Kurs bölümleri")}
            >
              {(
                [
                  ["genel", "Genel bakış"],
                  [
                    "notlar",
                    `Notlarım${
                      notes.length
                        ? ` (${notes.length})`
                        : ""
                    }`,
                  ],
                  ["kaynaklar", "Kaynaklar"],
                ] as [Tab, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={tab === id}
                  className={`${styles.tab} ${
                    tab === id ? styles.tabOn : ""
                  }`}
                  onClick={() => setTab(id)}
                >
                  {t(label)}
                </button>
              ))}
            </div>

            {/* =================================================
                GENEL BAKIŞ
            ================================================= */}

            {tab === "genel" && (
              <div className={styles.panel}>
                <h3 className={styles.h3}>
                  {t("Bu kursta neler öğreneceksin")}
                </h3>

                <ul className={styles.checks}>
                  {course.learn.map((item) => (
                    <li key={item}>{t(item)}</li>
                  ))}
                </ul>

                <h3 className={styles.h3}>
                  {t("Başlamadan önce")}
                </h3>

                <ul className={styles.plain}>
                  {course.requirements.map((item) => (
                    <li key={item}>{t(item)}</li>
                  ))}
                </ul>

                <h3 className={styles.h3}>
                  {t("Modüller")}
                </h3>

                <ol className={styles.modSummary}>
                  {course.modules.map((module) => (
                    <li key={module.id}>
                      <strong>{t(module.title)}</strong>
                      <span>{t(module.summary)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* =================================================
                NOTLAR
            ================================================= */}

            {tab === "notlar" && (
              <div className={styles.panel}>
                <h3 className={styles.h3}>
                  {t("Bu ders için not al")}
                </h3>

                <textarea
                  className={styles.textarea}
                  value={draft}
                  onChange={(event) =>
                    setDraft(event.target.value)
                  }
                  placeholder={t("İzlerken aklına gelenleri, kod parçalarını ya da sormak istediklerini yaz")}
                  rows={4}
                />

                <div className={styles.noteActions}>
                  <small>
                    {t("Notlar bu tarayıcıda saklanır.")}
                  </small>

                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={addNote}
                    disabled={!draft.trim()}
                  >
                    {t("Notu kaydet")}
                  </button>
                </div>

                {notes.length === 0 ? (
                  <p className={styles.empty}>
                    {t("Henüz notun yok. Bir ders izlerken buraya yazdıkların ders adıyla birlikte listelenir.")}
                  </p>
                ) : (
                  <ul className={styles.notes}>
                    {(lessonNotes.length
                      ? lessonNotes
                      : notes
                    ).map((note) => (
                      <li key={note.id}>
                        <button
                          type="button"
                          className={styles.noteLesson}
                          onClick={() =>
                            select(note.lessonId)
                          }
                        >
                          {t(lessonTitle(note.lessonId))}
                        </button>

                        <p>{t(note.text)}</p>

                        <button
                          type="button"
                          className={styles.noteDelete}
                          onClick={() =>
                            setNotes((current) =>
                              current.filter(
                                (item) =>
                                  item.id !== note.id,
                              ),
                            )
                          }
                        >
                          {t("Sil")}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {lessonNotes.length === 0 &&
                  notes.length > 0 && (
                    <p className={styles.empty}>
                      {t("Bu derse ait not yok, tüm notların gösteriliyor.")}
                    </p>
                  )}
              </div>
            )}

            {/* =================================================
                KAYNAKLAR
            ================================================= */}

            {tab === "kaynaklar" && (
              <div className={styles.panel}>
                <h3 className={styles.h3}>
                  {t("Ders kaynakları")}
                </h3>

                {course.resources.length === 0 ? (
                  <p className={styles.empty}>
                    {t("Bu kurs için henüz kaynak eklenmemiş.")}
                  </p>
                ) : (
                  <ul className={styles.resources}>
                    {course.resources.map((resource) => (
                      <li key={resource.title}>
                        <span className={styles.rType}>
                          {t(resource.type)}
                        </span>

                        <span className={styles.rTitle}>
                          {t(resource.title)}
                        </span>

                        {resource.size && (
                          <small>{t(resource.size)}</small>
                        )}

                        <a
                          href={resource.href}
                          className={styles.rLink}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t(resource.type === "Link"
                            ? "Aç"
                            : "İndir")}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {/* =================================================
              MÜFREDAT
          ================================================= */}

          <aside
            className={styles.side}
            aria-label={t("Müfredat")}
          >
            <div className={styles.sideTop}>
              <div className={styles.sideRow}>
                <h2 className={styles.sideTitle}>
                  {t("Müfredat")}
                </h2>

                <span className={styles.pct}>
                  %{t(pct)}
                </span>
              </div>

              <div
                className={styles.bar}
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("Kurs ilerlemesi")}
              >
                <span
                  style={{
                    width: `${pct}%`,
                  }}
                />
              </div>

              <p className={styles.sideMeta}>
                {t(done.length)} / {t(flat.length)} {t("ders tamamlandı")}
              </p>
            </div>

            <div className={styles.modules}>
              {course.modules.map((module) => {
                const isOpen = open.includes(module.id);

                const doneInModule =
                  module.lessons.filter((lessonItem) =>
                    done.includes(lessonItem.id),
                  ).length;

                const complete =
                  module.lessons.length > 0 &&
                  doneInModule ===
                    module.lessons.length;

                const seconds =
                  module.lessons.reduce(
                    (total, lessonItem) =>
                      total +
                      toSeconds(lessonItem.duration),
                    0,
                  );

                return (
                  <div
                    key={module.id}
                    className={styles.module}
                  >
                    <button
                      type="button"
                      className={styles.modBtn}
                      aria-expanded={isOpen}
                      onClick={() =>
                        toggleModule(module.id)
                      }
                    >
                      <span
                        className={`${styles.node} ${
                          complete
                            ? styles.nodeDone
                            : ""
                        }`}
                      >
                        {t(complete ? "✓" : "")}
                      </span>

                      <span className={styles.modText}>
                        <strong>{t(module.title)}</strong>

                        <small>
                          {t(doneInModule)}/
                          {t(module.lessons.length)} {t("ders ·")}{" "}
                          {t(formatTotal(seconds))}
                        </small>
                      </span>

                      <span
                        className={`${styles.chev} ${
                          isOpen
                            ? styles.chevOpen
                            : ""
                        }`}
                      >
                        ›
                      </span>
                    </button>

                    {isOpen && (
                      <ul className={styles.lessons}>
                        {module.lessons.map(
                          (lessonItem) => {
                            const lessonDone =
                              done.includes(
                                lessonItem.id,
                              );

                            const current =
                              lessonItem.id === active;

                            return (
                              <li
                                key={lessonItem.id}
                                className={`${styles.lesson} ${
                                  lessonDone
                                    ? styles.lessonDone
                                    : ""
                                } ${
                                  current
                                    ? styles.lessonCur
                                    : ""
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    select(
                                      lessonItem.id,
                                    )
                                  }
                                  aria-current={
                                    current
                                      ? "true"
                                      : undefined
                                  }
                                >
                                  <span
                                    className={
                                      styles.lTitle
                                    }
                                  >
                                    {t(lessonItem.title)}
                                  </span>

                                  <span
                                    className={
                                      styles.lMeta
                                    }
                                  >
                                    {lessonItem.kind !==
                                      "video" && (
                                      <em
                                        className={
                                          styles.kind
                                        }
                                      >
                                        {
                                          t(KIND_LABEL[
                                            lessonItem
                                              .kind
                                          ])
                                        }
                                      </em>
                                    )}

                                    {lessonItem.preview && (
                                      <em
                                        className={
                                          styles.free
                                        }
                                      >
                                        {t("Ücretsiz")}
                                      </em>
                                    )}

                                    <span>
                                      {
                                        t(lessonItem.duration)
                                      }
                                    </span>
                                  </span>
                                </button>
                              </li>
                            );
                          },
                        )}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}