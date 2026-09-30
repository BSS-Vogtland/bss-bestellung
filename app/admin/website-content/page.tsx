"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { getPrimaryMailtoHref } from "@/lib/site-config";

type WebsiteContentBlock = {
  id?: string;
  _client_key: string;
  page_key: string;
  section_key: string;
  content: Record<string, any>;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

type PageOption = {
  key: string;
  label: string;
  description: string;
  publicPath: string;
};

const PAGE_OPTIONS: PageOption[] = [
  {
    key: "home",
    label: "Startseite",
    description: "Hero, Leistungen, Vorteile und Startseitenbereiche",
    publicPath: "/",
  },
  {
    key: "klassiker",
    label: "Klassiker",
    description: "Klassiker-Seite mit Kategorien und Artikeln",
    publicPath: "/klassiker",
  },
  {
    key: "technik_auf_lager",
    label: "Technik auf Lager",
    description: "Lagertechnik, Geräte und verfügbare Technikangebote",
    publicPath: "/technik-auf-lager",
  },
  {
    key: "techniker_service",
    label: "Techniker-Service",
    description: "Servicebereiche, Ablauf und Vorteile",
    publicPath: "/techniker-service",
  },
  {
    key: "kassensysteme",
    label: "Kassensysteme",
    description: "Kassenlösungen, Beratung und Servicebereiche",
    publicPath: "/kassensysteme",
  },
  {
    key: "kundenbereich",
    label: "Kundenbereich",
    description: "Kundenportal, Nachbestellung und spätere Login-Bereiche",
    publicPath: "/kundenbereich",
  },
];

const DEFAULT_SECTIONS = [
  "hero",
  "services",
  "benefits",
  "steps",
  "areas",
  "categories",
  "items",
];

function createClientKey() {
  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function cloneContent<T>(value: T): T {
  return JSON.parse(JSON.stringify(value ?? {}));
}

function normalizeApiBlocks(data: any): WebsiteContentBlock[] {
  const rawBlocks = Array.isArray(data)
    ? data
    : Array.isArray(data?.blocks)
      ? data.blocks
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.data)
          ? data.data
          : [];

  return rawBlocks.map((block: any) => ({
    id: block.id,
    _client_key: block.id ?? createClientKey(),
    page_key: block.page_key,
    section_key: block.section_key,
    content: block.content ?? {},
    sort_order: Number(block.sort_order ?? 0),
    is_active: Boolean(block.is_active ?? true),
    created_at: block.created_at,
    updated_at: block.updated_at,
  }));
}

function getArray(content: Record<string, any>, possibleKeys: string[]) {
  for (const key of possibleKeys) {
    if (Array.isArray(content?.[key])) return content[key];
  }

  return [];
}

function getArrayKey(content: Record<string, any>, possibleKeys: string[], fallbackKey: string) {
  for (const key of possibleKeys) {
    if (Array.isArray(content?.[key])) return key;
  }

  return fallbackKey;
}

function updateArray(
  content: Record<string, any>,
  possibleKeys: string[],
  fallbackKey: string,
  nextArray: any[]
) {
  const nextContent = cloneContent(content);
  const key = getArrayKey(nextContent, possibleKeys, fallbackKey);
  nextContent[key] = nextArray;
  return nextContent;
}

function getString(value: any, fallback = "") {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return fallback;
}

function getBoolean(value: any, fallback = false) {
  if (typeof value === "boolean") return value;
  return fallback;
}

function updateObjectField<T extends Record<string, any>>(
  object: T,
  field: string,
  value: any
): T {
  return {
    ...object,
    [field]: value,
  };
}

function createDefaultContent(sectionKey: string, pageKey: string): Record<string, any> {
  if (sectionKey === "hero") {
    return {
      eyebrow: "BSS-Bestellung.de",
      title: "Ãœberschrift bearbeiten",
      subtitle: "Kurzer erklärender Text für diesen Bereich.",
      primaryLabel: "Mehr erfahren",
      primaryHref: "/",
      secondaryLabel: "Kontakt aufnehmen",
      secondaryHref: getPrimaryMailtoHref(),
    };
  }

  if (sectionKey === "services") {
    return {
      services: [
        {
          title: "Neue Leistung",
          text: "Kurze Beschreibung der Leistung.",
          href: "/",
          label: "Mehr erfahren",
        },
      ],
    };
  }

  if (sectionKey === "benefits") {
    return {
      benefits: [
        {
          title: "Neuer Vorteil",
          text: "Kurze Beschreibung des Vorteils.",
        },
      ],
    };
  }

  if (sectionKey === "steps") {
    return {
      steps: [
        {
          title: "Schritt 1",
          text: "Kurze Beschreibung des Schrittes.",
        },
      ],
    };
  }

  if (sectionKey === "areas") {
    return {
      areas: [
        {
          title: "Neuer Bereich",
          text: "Kurze Beschreibung des Bereichs.",
          items: ["Punkt 1", "Punkt 2"],
        },
      ],
    };
  }

  if (pageKey === "klassiker" && sectionKey === "categories") {
    return {
      categories: [
        {
          title: "Neue Kategorie",
          description: "Kurze Beschreibung der Kategorie.",
          items: [
            {
              name: "Neuer Artikel",
              description: "Kurze Artikelbeschreibung.",
            },
          ],
        },
      ],
    };
  }

  if (pageKey === "technik_auf_lager" && sectionKey === "items") {
    return {
      items: [
        {
          title: "Neuer Technik-Artikel",
          category: "Kategorie",
          description: "Kurze Beschreibung des Artikels.",
          badge: "Auf Lager",
          available: true,
        },
      ],
    };
  }

  return {
    title: "Neuer Inhalt",
    text: "Inhalt bearbeiten.",
  };
}

function getEditorLabel(block: WebsiteContentBlock) {
  const pageKey = block.page_key;
  const sectionKey = block.section_key;

  if (sectionKey === "hero") return "Hero-Bereich";
  if (sectionKey === "services") return "Leistungs-Karten";
  if (sectionKey === "benefits") return "Vorteile";
  if (sectionKey === "steps") return "Schritte / Ablauf";
  if (sectionKey === "areas") return "Bereiche";
  if (pageKey === "klassiker" && sectionKey === "categories") return "Klassiker-Kategorien";
  if (pageKey === "technik_auf_lager" && sectionKey === "items") return "Technik-Einträge";

  return "Individueller Inhalt";
}

function getEditorType(block: WebsiteContentBlock) {
  const pageKey = block.page_key;
  const sectionKey = block.section_key;

  if (sectionKey === "hero") return "hero";
  if (pageKey === "klassiker" && sectionKey === "categories") return "klassikerCategories";
  if (pageKey === "technik_auf_lager" && sectionKey === "items") return "technikItems";
  if (sectionKey === "services") return "services";
  if (sectionKey === "benefits") return "benefits";
  if (sectionKey === "steps") return "steps";
  if (sectionKey === "areas") return "areas";

  const content = block.content ?? {};

  if (Array.isArray(content.services) || Array.isArray(content.cards)) return "services";
  if (Array.isArray(content.benefits)) return "benefits";
  if (Array.isArray(content.steps)) return "steps";
  if (Array.isArray(content.areas)) return "areas";
  if (Array.isArray(content.categories)) return "klassikerCategories";
  if (Array.isArray(content.items)) return "technikItems";

  return "json";
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function SmallButton({
  children,
  onClick,
  variant = "default",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "default" | "danger" | "ghost";
  type?: "button" | "submit";
}) {
  const classes =
    variant === "danger"
      ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
      : variant === "ghost"
        ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        : "border-[#071832] bg-[#071832] text-white hover:bg-[#10274D]";

  return (
    <button
      type={type}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-xs font-bold transition ${classes}`}
    >
      {children}
    </button>
  );
}

function HeroEditor({
  content,
  onChange,
}: {
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
}) {
  return (
    <div className="grid gap-4">
      <Field
        label="Kleine Zeile / Eyebrow"
        value={getString(content.eyebrow)}
        onChange={(value) => onChange(updateObjectField(content, "eyebrow", value))}
      />

      <Field
        label="Titel / Hauptüberschrift"
        value={getString(content.title || content.headline)}
        onChange={(value) => {
          const next = cloneContent(content);
          if ("headline" in next && !("title" in next)) next.headline = value;
          else next.title = value;
          onChange(next);
        }}
      />

      <TextAreaField
        label="Untertitel / Beschreibung"
        value={getString(content.subtitle || content.description || content.text)}
        onChange={(value) => {
          const next = cloneContent(content);
          if ("description" in next && !("subtitle" in next)) next.description = value;
          else if ("text" in next && !("subtitle" in next)) next.text = value;
          else next.subtitle = value;
          onChange(next);
        }}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Primärer Button Text"
          value={getString(content.primaryLabel || content.primary_label)}
          onChange={(value) => {
            const next = cloneContent(content);
            if ("primary_label" in next && !("primaryLabel" in next)) {
              next.primary_label = value;
            } else {
              next.primaryLabel = value;
            }
            onChange(next);
          }}
        />

        <Field
          label="Primärer Button Link"
          value={getString(content.primaryHref || content.primary_href)}
          onChange={(value) => {
            const next = cloneContent(content);
            if ("primary_href" in next && !("primaryHref" in next)) {
              next.primary_href = value;
            } else {
              next.primaryHref = value;
            }
            onChange(next);
          }}
        />

        <Field
          label="Sekundärer Button Text"
          value={getString(content.secondaryLabel || content.secondary_label)}
          onChange={(value) => {
            const next = cloneContent(content);
            if ("secondary_label" in next && !("secondaryLabel" in next)) {
              next.secondary_label = value;
            } else {
              next.secondaryLabel = value;
            }
            onChange(next);
          }}
        />

        <Field
          label="Sekundärer Button Link"
          value={getString(content.secondaryHref || content.secondary_href)}
          onChange={(value) => {
            const next = cloneContent(content);
            if ("secondary_href" in next && !("secondaryHref" in next)) {
              next.secondary_href = value;
            } else {
              next.secondaryHref = value;
            }
            onChange(next);
          }}
        />
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-[#071832]">
        Zusatzfelder bleiben erhalten. Hier werden nur die wichtigsten Hero-Felder komfortabel
        bearbeitbar gemacht.
      </div>
    </div>
  );
}

function CardListEditor({
  content,
  onChange,
  possibleKeys,
  fallbackKey,
  addLabel,
}: {
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
  possibleKeys: string[];
  fallbackKey: string;
  addLabel: string;
}) {
  const list = getArray(content, possibleKeys);

  const updateItem = (index: number, field: string, value: any) => {
    const nextList = list.map((item: any, itemIndex: number) =>
      itemIndex === index ? updateObjectField(item ?? {}, field, value) : item
    );

    onChange(updateArray(content, possibleKeys, fallbackKey, nextList));
  };

  const removeItem = (index: number) => {
    const nextList = list.filter((_: any, itemIndex: number) => itemIndex !== index);
    onChange(updateArray(content, possibleKeys, fallbackKey, nextList));
  };

  const addItem = () => {
    const nextList = [
      ...list,
      {
        title: "Neuer Eintrag",
        text: "Kurze Beschreibung.",
        href: "/",
        label: "Mehr erfahren",
      },
    ];

    onChange(updateArray(content, possibleKeys, fallbackKey, nextList));
  };

  return (
    <div className="grid gap-4">
      {list.map((item: any, index: number) => (
        <div key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Karte {index + 1}
              </p>
              <h4 className="text-base font-black text-[#071832]">
                {getString(item?.title || item?.headline || item?.name, "Neuer Eintrag")}
              </h4>
            </div>

            <SmallButton variant="danger" onClick={() => removeItem(index)}>
              Entfernen
            </SmallButton>
          </div>

          <div className="grid gap-4">
            <Field
              label="Titel"
              value={getString(item?.title || item?.headline || item?.name)}
              onChange={(value) => {
                if ("headline" in (item ?? {}) && !("title" in (item ?? {}))) {
                  updateItem(index, "headline", value);
                } else if ("name" in (item ?? {}) && !("title" in (item ?? {}))) {
                  updateItem(index, "name", value);
                } else {
                  updateItem(index, "title", value);
                }
              }}
            />

            <TextAreaField
              label="Beschreibung"
              value={getString(item?.text || item?.description)}
              onChange={(value) => {
                if ("description" in (item ?? {}) && !("text" in (item ?? {}))) {
                  updateItem(index, "description", value);
                } else {
                  updateItem(index, "text", value);
                }
              }}
              rows={3}
            />

            <div className="grid gap-4 md:grid-cols-3">
              <Field
                label="Badge / Kategorie"
                value={getString(item?.badge || item?.category)}
                onChange={(value) => {
                  if ("category" in (item ?? {}) && !("badge" in (item ?? {}))) {
                    updateItem(index, "category", value);
                  } else {
                    updateItem(index, "badge", value);
                  }
                }}
              />

              <Field
                label="Button-Text"
                value={getString(item?.label || item?.buttonLabel)}
                onChange={(value) => {
                  if ("buttonLabel" in (item ?? {}) && !("label" in (item ?? {}))) {
                    updateItem(index, "buttonLabel", value);
                  } else {
                    updateItem(index, "label", value);
                  }
                }}
              />

              <Field
                label="Link"
                value={getString(item?.href || item?.url)}
                onChange={(value) => {
                  if ("url" in (item ?? {}) && !("href" in (item ?? {}))) {
                    updateItem(index, "url", value);
                  } else {
                    updateItem(index, "href", value);
                  }
                }}
              />
            </div>
          </div>
        </div>
      ))}

      <div>
        <SmallButton onClick={addItem}>{addLabel}</SmallButton>
      </div>
    </div>
  );
}

function AreasEditor({
  content,
  onChange,
}: {
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
}) {
  const possibleKeys = ["areas", "items"];
  const fallbackKey = "areas";
  const list = getArray(content, possibleKeys);

  const updateArea = (index: number, nextArea: Record<string, any>) => {
    const nextList = list.map((item: any, itemIndex: number) =>
      itemIndex === index ? nextArea : item
    );

    onChange(updateArray(content, possibleKeys, fallbackKey, nextList));
  };

  const removeArea = (index: number) => {
    const nextList = list.filter((_: any, itemIndex: number) => itemIndex !== index);
    onChange(updateArray(content, possibleKeys, fallbackKey, nextList));
  };

  const addArea = () => {
    const nextList = [
      ...list,
      {
        title: "Neuer Bereich",
        text: "Kurze Beschreibung.",
        items: ["Punkt 1"],
      },
    ];

    onChange(updateArray(content, possibleKeys, fallbackKey, nextList));
  };

  return (
    <div className="grid gap-4">
      {list.map((area: any, index: number) => {
        const areaItems = Array.isArray(area?.items) ? area.items : [];

        return (
          <div key={index} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  Bereich {index + 1}
                </p>
                <h4 className="text-base font-black text-[#071832]">
                  {getString(area?.title || area?.headline, "Neuer Bereich")}
                </h4>
              </div>

              <SmallButton variant="danger" onClick={() => removeArea(index)}>
                Entfernen
              </SmallButton>
            </div>

            <div className="grid gap-4">
              <Field
                label="Titel"
                value={getString(area?.title || area?.headline)}
                onChange={(value) => {
                  const nextArea = cloneContent(area ?? {});
                  if ("headline" in nextArea && !("title" in nextArea)) {
                    nextArea.headline = value;
                  } else {
                    nextArea.title = value;
                  }
                  updateArea(index, nextArea);
                }}
              />

              <TextAreaField
                label="Beschreibung"
                value={getString(area?.text || area?.description)}
                onChange={(value) => {
                  const nextArea = cloneContent(area ?? {});
                  if ("description" in nextArea && !("text" in nextArea)) {
                    nextArea.description = value;
                  } else {
                    nextArea.text = value;
                  }
                  updateArea(index, nextArea);
                }}
                rows={3}
              />

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                    Stichpunkte
                  </p>

                  <SmallButton
                    variant="ghost"
                    onClick={() => {
                      const nextArea = cloneContent(area ?? {});
                      nextArea.items = [...areaItems, "Neuer Punkt"];
                      updateArea(index, nextArea);
                    }}
                  >
                    Punkt hinzufügen
                  </SmallButton>
                </div>

                <div className="grid gap-3">
                  {areaItems.map((point: any, pointIndex: number) => (
                    <div key={pointIndex} className="flex gap-2">
                      <input
                        value={getString(point)}
                        onChange={(event) => {
                          const nextArea = cloneContent(area ?? {});
                          nextArea.items = areaItems.map((oldPoint: any, oldIndex: number) =>
                            oldIndex === pointIndex ? event.target.value : oldPoint
                          );
                          updateArea(index, nextArea);
                        }}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          const nextArea = cloneContent(area ?? {});
                          nextArea.items = areaItems.filter(
                            (_: any, oldIndex: number) => oldIndex !== pointIndex
                          );
                          updateArea(index, nextArea);
                        }}
                        className="rounded-2xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        X
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div>
        <SmallButton onClick={addArea}>Bereich hinzufügen</SmallButton>
      </div>
    </div>
  );
}

function KlassikerCategoriesEditor({
  content,
  onChange,
}: {
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
}) {
  const possibleKeys = ["categories", "items"];
  const fallbackKey = "categories";
  const categories = getArray(content, possibleKeys);

  const updateCategory = (index: number, nextCategory: Record<string, any>) => {
    const nextCategories = categories.map((category: any, categoryIndex: number) =>
      categoryIndex === index ? nextCategory : category
    );

    onChange(updateArray(content, possibleKeys, fallbackKey, nextCategories));
  };

  const removeCategory = (index: number) => {
    const nextCategories = categories.filter(
      (_: any, categoryIndex: number) => categoryIndex !== index
    );

    onChange(updateArray(content, possibleKeys, fallbackKey, nextCategories));
  };

  const addCategory = () => {
    const nextCategories = [
      ...categories,
      {
        title: "Neue Kategorie",
        description: "Kurze Beschreibung der Kategorie.",
        items: [
          {
            name: "Neuer Artikel",
            description: "Kurze Artikelbeschreibung.",
          },
        ],
      },
    ];

    onChange(updateArray(content, possibleKeys, fallbackKey, nextCategories));
  };

  return (
    <div className="grid gap-5">
      {categories.map((category: any, categoryIndex: number) => {
        const categoryItems = Array.isArray(category?.items) ? category.items : [];

        return (
          <div
            key={categoryIndex}
            className="rounded-3xl border border-[#DDE6F0] bg-[#F8FBFD] p-5"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  Klassiker-Kategorie {categoryIndex + 1}
                </p>
                <h4 className="text-lg font-black text-[#071832]">
                  {getString(category?.title || category?.name, "Neue Kategorie")}
                </h4>
              </div>

              <SmallButton variant="danger" onClick={() => removeCategory(categoryIndex)}>
                Kategorie entfernen
              </SmallButton>
            </div>

            <div className="grid gap-4">
              <Field
                label="Kategorie-Titel"
                value={getString(category?.title || category?.name)}
                onChange={(value) => {
                  const nextCategory = cloneContent(category ?? {});
                  if ("name" in nextCategory && !("title" in nextCategory)) {
                    nextCategory.name = value;
                  } else {
                    nextCategory.title = value;
                  }
                  updateCategory(categoryIndex, nextCategory);
                }}
              />

              <TextAreaField
                label="Kategorie-Beschreibung"
                value={getString(category?.description || category?.text)}
                onChange={(value) => {
                  const nextCategory = cloneContent(category ?? {});
                  if ("text" in nextCategory && !("description" in nextCategory)) {
                    nextCategory.text = value;
                  } else {
                    nextCategory.description = value;
                  }
                  updateCategory(categoryIndex, nextCategory);
                }}
                rows={3}
              />

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                    Artikel in dieser Kategorie
                  </p>

                  <SmallButton
                    variant="ghost"
                    onClick={() => {
                      const nextCategory = cloneContent(category ?? {});
                      nextCategory.items = [
                        ...categoryItems,
                        {
                          name: "Neuer Artikel",
                          description: "Kurze Artikelbeschreibung.",
                        },
                      ];
                      updateCategory(categoryIndex, nextCategory);
                    }}
                  >
                    Artikel hinzufügen
                  </SmallButton>
                </div>

                <div className="grid gap-4">
                  {categoryItems.map((item: any, itemIndex: number) => {
                    const itemIsString = typeof item === "string";

                    return (
                      <div
                        key={itemIndex}
                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <p className="text-sm font-black text-[#071832]">
                            Artikel {itemIndex + 1}
                          </p>

                          <SmallButton
                            variant="danger"
                            onClick={() => {
                              const nextCategory = cloneContent(category ?? {});
                              nextCategory.items = categoryItems.filter(
                                (_: any, oldIndex: number) => oldIndex !== itemIndex
                              );
                              updateCategory(categoryIndex, nextCategory);
                            }}
                          >
                            Entfernen
                          </SmallButton>
                        </div>

                        {itemIsString ? (
                          <Field
                            label="Artikelname"
                            value={getString(item)}
                            onChange={(value) => {
                              const nextCategory = cloneContent(category ?? {});
                              nextCategory.items = categoryItems.map(
                                (oldItem: any, oldIndex: number) =>
                                  oldIndex === itemIndex ? value : oldItem
                              );
                              updateCategory(categoryIndex, nextCategory);
                            }}
                          />
                        ) : (
                          <div className="grid gap-4">
                            <Field
                              label="Artikelname"
                              value={getString(item?.name || item?.title)}
                              onChange={(value) => {
                                const nextCategory = cloneContent(category ?? {});
                                nextCategory.items = categoryItems.map(
                                  (oldItem: any, oldIndex: number) => {
                                    if (oldIndex !== itemIndex) return oldItem;

                                    const nextItem = cloneContent(oldItem ?? {});
                                    if ("title" in nextItem && !("name" in nextItem)) {
                                      nextItem.title = value;
                                    } else {
                                      nextItem.name = value;
                                    }

                                    return nextItem;
                                  }
                                );
                                updateCategory(categoryIndex, nextCategory);
                              }}
                            />

                            <TextAreaField
                              label="Artikelbeschreibung"
                              value={getString(item?.description || item?.text)}
                              onChange={(value) => {
                                const nextCategory = cloneContent(category ?? {});
                                nextCategory.items = categoryItems.map(
                                  (oldItem: any, oldIndex: number) => {
                                    if (oldIndex !== itemIndex) return oldItem;

                                    const nextItem = cloneContent(oldItem ?? {});
                                    if ("text" in nextItem && !("description" in nextItem)) {
                                      nextItem.text = value;
                                    } else {
                                      nextItem.description = value;
                                    }

                                    return nextItem;
                                  }
                                );
                                updateCategory(categoryIndex, nextCategory);
                              }}
                              rows={2}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div>
        <SmallButton onClick={addCategory}>Kategorie hinzufügen</SmallButton>
      </div>
    </div>
  );
}

function TechnikItemsEditor({
  content,
  onChange,
}: {
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
}) {
  const possibleKeys = ["items", "products", "technikItems"];
  const fallbackKey = "items";
  const items = getArray(content, possibleKeys);

  const updateItem = (index: number, nextItem: Record<string, any>) => {
    const nextItems = items.map((item: any, itemIndex: number) =>
      itemIndex === index ? nextItem : item
    );

    onChange(updateArray(content, possibleKeys, fallbackKey, nextItems));
  };

  const removeItem = (index: number) => {
    const nextItems = items.filter((_: any, itemIndex: number) => itemIndex !== index);
    onChange(updateArray(content, possibleKeys, fallbackKey, nextItems));
  };

  const addItem = () => {
    const nextItems = [
      ...items,
      {
        title: "Neuer Technik-Artikel",
        category: "Kategorie",
        description: "Kurze Beschreibung.",
        badge: "Auf Lager",
        available: true,
      },
    ];

    onChange(updateArray(content, possibleKeys, fallbackKey, nextItems));
  };

  return (
    <div className="grid gap-4">
      {items.map((item: any, index: number) => (
        <div key={index} className="rounded-3xl border border-[#DDE6F0] bg-[#F8FBFD] p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Technik-Eintrag {index + 1}
              </p>
              <h4 className="text-lg font-black text-[#071832]">
                {getString(item?.title || item?.name, "Neuer Technik-Artikel")}
              </h4>
            </div>

            <SmallButton variant="danger" onClick={() => removeItem(index)}>
              Eintrag entfernen
            </SmallButton>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Titel / Name"
                value={getString(item?.title || item?.name)}
                onChange={(value) => {
                  const nextItem = cloneContent(item ?? {});
                  if ("name" in nextItem && !("title" in nextItem)) {
                    nextItem.name = value;
                  } else {
                    nextItem.title = value;
                  }
                  updateItem(index, nextItem);
                }}
              />

              <Field
                label="Kategorie"
                value={getString(item?.category)}
                onChange={(value) => {
                  updateItem(index, updateObjectField(item ?? {}, "category", value));
                }}
              />
            </div>

            <TextAreaField
              label="Beschreibung"
              value={getString(item?.description || item?.text)}
              onChange={(value) => {
                const nextItem = cloneContent(item ?? {});
                if ("text" in nextItem && !("description" in nextItem)) {
                  nextItem.text = value;
                } else {
                  nextItem.description = value;
                }
                updateItem(index, nextItem);
              }}
              rows={3}
            />

            <div className="grid gap-4 md:grid-cols-3">
              <Field
                label="Badge"
                value={getString(item?.badge)}
                onChange={(value) => {
                  updateItem(index, updateObjectField(item ?? {}, "badge", value));
                }}
              />

              <Field
                label="Button-Text"
                value={getString(item?.label || item?.buttonLabel)}
                onChange={(value) => {
                  const nextItem = cloneContent(item ?? {});
                  if ("buttonLabel" in nextItem && !("label" in nextItem)) {
                    nextItem.buttonLabel = value;
                  } else {
                    nextItem.label = value;
                  }
                  updateItem(index, nextItem);
                }}
              />

              <Field
                label="Link"
                value={getString(item?.href || item?.url)}
                onChange={(value) => {
                  const nextItem = cloneContent(item ?? {});
                  if ("url" in nextItem && !("href" in nextItem)) {
                    nextItem.url = value;
                  } else {
                    nextItem.href = value;
                  }
                  updateItem(index, nextItem);
                }}
              />
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <input
                type="checkbox"
                checked={getBoolean(item?.available, true)}
                onChange={(event) => {
                  updateItem(
                    index,
                    updateObjectField(item ?? {}, "available", event.target.checked)
                  );
                }}
                className="h-5 w-5 rounded border-slate-300 text-[#AF1B14]"
              />
              <span className="text-sm font-semibold text-slate-800">
                Artikel ist verfügbar / auf Lager
              </span>
            </label>
          </div>
        </div>
      ))}

      <div>
        <SmallButton onClick={addItem}>Technik-Eintrag hinzufügen</SmallButton>
      </div>
    </div>
  );
}

function JsonFallbackEditor({
  content,
  onChange,
}: {
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
}) {
  const [raw, setRaw] = useState(() => JSON.stringify(content ?? {}, null, 2));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRaw(JSON.stringify(content ?? {}, null, 2));
    setError(null);
  }, [content]);

  return (
    <div className="grid gap-3">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Für diese Struktur gibt es noch keinen eigenen Formular-Editor. Du kannst sie hier
        weiterhin als JSON bearbeiten.
      </div>

      <textarea
        value={raw}
        onChange={(event) => {
          const nextRaw = event.target.value;
          setRaw(nextRaw);

          try {
            const parsed = JSON.parse(nextRaw);
            setError(null);
            onChange(parsed);
          } catch {
            setError("JSON ist aktuell nicht gültig. Bitte prüfen.");
          }
        }}
        rows={12}
        className="w-full rounded-2xl border border-slate-200 bg-slate-950 px-4 py-3 font-mono text-sm text-slate-50 outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />

      {error ? <p className="text-sm font-semibold text-red-700">{error}</p> : null}
    </div>
  );
}

function BlockContentEditor({
  block,
  onChange,
}: {
  block: WebsiteContentBlock;
  onChange: (content: Record<string, any>) => void;
}) {
  const editorType = getEditorType(block);

  if (editorType === "hero") {
    return <HeroEditor content={block.content ?? {}} onChange={onChange} />;
  }

  if (editorType === "services") {
    return (
      <CardListEditor
        content={block.content ?? {}}
        onChange={onChange}
        possibleKeys={["services", "cards", "items"]}
        fallbackKey="services"
        addLabel="Leistung hinzufügen"
      />
    );
  }

  if (editorType === "benefits") {
    return (
      <CardListEditor
        content={block.content ?? {}}
        onChange={onChange}
        possibleKeys={["benefits", "items", "cards"]}
        fallbackKey="benefits"
        addLabel="Vorteil hinzufügen"
      />
    );
  }

  if (editorType === "steps") {
    return (
      <CardListEditor
        content={block.content ?? {}}
        onChange={onChange}
        possibleKeys={["steps", "items"]}
        fallbackKey="steps"
        addLabel="Schritt hinzufügen"
      />
    );
  }

  if (editorType === "areas") {
    return <AreasEditor content={block.content ?? {}} onChange={onChange} />;
  }

  if (editorType === "klassikerCategories") {
    return <KlassikerCategoriesEditor content={block.content ?? {}} onChange={onChange} />;
  }

  if (editorType === "technikItems") {
    return <TechnikItemsEditor content={block.content ?? {}} onChange={onChange} />;
  }

  return <JsonFallbackEditor content={block.content ?? {}} onChange={onChange} />;
}

function PreviewShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[1.5rem] border border-[#DDE6F0] bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            Live-Vorschau
          </p>
          <h4 className="text-base font-black text-[#071832]">{title}</h4>
        </div>
        <span className="rounded-full bg-[#F3F6F9] px-3 py-1 text-xs font-bold text-slate-600">
          Entwurf
        </span>
      </div>

      {children}
    </div>
  );
}

function HeroPreview({ content }: { content: Record<string, any> }) {
  const eyebrow = getString(content.eyebrow, "BSS-Bestellung.de");
  const title = getString(content.title || content.headline, "Hero-Ãœberschrift");
  const subtitle = getString(
    content.subtitle || content.description || content.text,
    "Hier erscheint die Beschreibung des Hero-Bereichs."
  );
  const primaryLabel = getString(content.primaryLabel || content.primary_label, "Mehr erfahren");
  const secondaryLabel = getString(
    content.secondaryLabel || content.secondary_label,
    "Kontakt aufnehmen"
  );

  return (
    <PreviewShell title="Hero-Bereich">
      <div className="overflow-hidden rounded-[1.25rem] bg-[#071832] p-6 text-white">
        <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-red-200">
          {eyebrow}
        </p>
        <h3 className="max-w-2xl text-3xl font-black leading-tight md:text-4xl">{title}</h3>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100">{subtitle}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {primaryLabel ? (
            <span className="rounded-full bg-[#AF1B14] px-4 py-2 text-xs font-black text-white">
              {primaryLabel}
            </span>
          ) : null}
          {secondaryLabel ? (
            <span className="rounded-full border border-white/30 px-4 py-2 text-xs font-black text-white">
              {secondaryLabel}
            </span>
          ) : null}
        </div>
      </div>
    </PreviewShell>
  );
}

function CardsPreview({
  content,
  possibleKeys,
  title,
}: {
  content: Record<string, any>;
  possibleKeys: string[];
  title: string;
}) {
  const items = getArray(content, possibleKeys);

  return (
    <PreviewShell title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Noch keine Einträge vorhanden.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.slice(0, 6).map((item: any, index: number) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4"
            >
              {getString(item?.badge || item?.category) ? (
                <p className="mb-2 text-xs font-black uppercase tracking-[0.16em] text-[#AF1B14]">
                  {getString(item?.badge || item?.category)}
                </p>
              ) : null}
              <h5 className="text-base font-black text-[#071832]">
                {getString(item?.title || item?.headline || item?.name, "Eintrag")}
              </h5>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {getString(item?.text || item?.description, "Beschreibung")}
              </p>
            </div>
          ))}
        </div>
      )}

      {items.length > 6 ? (
        <p className="mt-3 text-xs font-semibold text-slate-500">
          + {items.length - 6} weitere Einträge
        </p>
      ) : null}
    </PreviewShell>
  );
}

function AreasPreview({ content }: { content: Record<string, any> }) {
  const areas = getArray(content, ["areas", "items"]);

  return (
    <PreviewShell title="Bereiche">
      <div className="grid gap-3">
        {areas.length === 0 ? (
          <p className="text-sm text-slate-500">Noch keine Bereiche vorhanden.</p>
        ) : (
          areas.slice(0, 5).map((area: any, index: number) => {
            const points = Array.isArray(area?.items) ? area.items : [];

            return (
              <div key={index} className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
                <h5 className="text-base font-black text-[#071832]">
                  {getString(area?.title || area?.headline, "Bereich")}
                </h5>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {getString(area?.text || area?.description, "Beschreibung")}
                </p>

                {points.length > 0 ? (
                  <ul className="mt-3 grid gap-1 text-sm text-slate-700">
                    {points.slice(0, 4).map((point: any, pointIndex: number) => (
                      <li key={pointIndex}>â€¢ {getString(point)}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </PreviewShell>
  );
}

function KlassikerPreview({ content }: { content: Record<string, any> }) {
  const categories = getArray(content, ["categories", "items"]);

  return (
    <PreviewShell title="Klassiker-Kategorien">
      <div className="grid gap-3">
        {categories.length === 0 ? (
          <p className="text-sm text-slate-500">Noch keine Kategorien vorhanden.</p>
        ) : (
          categories.slice(0, 4).map((category: any, categoryIndex: number) => {
            const items = Array.isArray(category?.items) ? category.items : [];

            return (
              <div
                key={categoryIndex}
                className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4"
              >
                <h5 className="text-base font-black text-[#071832]">
                  {getString(category?.title || category?.name, "Kategorie")}
                </h5>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {getString(category?.description || category?.text, "Beschreibung")}
                </p>

                {items.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {items.slice(0, 8).map((item: any, itemIndex: number) => (
                      <span
                        key={itemIndex}
                        className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200"
                      >
                        {typeof item === "string"
                          ? item
                          : getString(item?.name || item?.title, "Artikel")}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </PreviewShell>
  );
}

function TechnikPreview({ content }: { content: Record<string, any> }) {
  const items = getArray(content, ["items", "products", "technikItems"]);

  return (
    <PreviewShell title="Technik-Einträge">
      <div className="grid gap-3 md:grid-cols-2">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">Noch keine Technik-Einträge vorhanden.</p>
        ) : (
          items.slice(0, 6).map((item: any, index: number) => (
            <div key={index} className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
              <div className="mb-2 flex flex-wrap gap-2">
                {getString(item?.category) ? (
                  <span className="rounded-full bg-[#071832] px-3 py-1 text-xs font-bold text-white">
                    {getString(item?.category)}
                  </span>
                ) : null}

                {getString(item?.badge) ? (
                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#AF1B14]">
                    {getString(item?.badge)}
                  </span>
                ) : null}
              </div>

              <h5 className="text-base font-black text-[#071832]">
                {getString(item?.title || item?.name, "Technik-Artikel")}
              </h5>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {getString(item?.description || item?.text, "Beschreibung")}
              </p>
              <p className="mt-3 text-xs font-bold text-slate-500">
                {getBoolean(item?.available, true) ? "Verfügbar" : "Nicht verfügbar"}
              </p>
            </div>
          ))
        )}
      </div>
    </PreviewShell>
  );
}

function JsonPreview({ content }: { content: Record<string, any> }) {
  return (
    <PreviewShell title="JSON-Vorschau">
      <pre className="max-h-[300px] overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-5 text-slate-100">
        {JSON.stringify(content ?? {}, null, 2)}
      </pre>
    </PreviewShell>
  );
}

function BlockPreview({ block }: { block: WebsiteContentBlock }) {
  const editorType = getEditorType(block);
  const content = block.content ?? {};

  if (editorType === "hero") return <HeroPreview content={content} />;
  if (editorType === "services") {
    return <CardsPreview content={content} possibleKeys={["services", "cards", "items"]} title="Leistungs-Karten" />;
  }
  if (editorType === "benefits") {
    return <CardsPreview content={content} possibleKeys={["benefits", "items", "cards"]} title="Vorteile" />;
  }
  if (editorType === "steps") {
    return <CardsPreview content={content} possibleKeys={["steps", "items"]} title="Schritte / Ablauf" />;
  }
  if (editorType === "areas") return <AreasPreview content={content} />;
  if (editorType === "klassikerCategories") return <KlassikerPreview content={content} />;
  if (editorType === "technikItems") return <TechnikPreview content={content} />;

  return <JsonPreview content={content} />;
}

export default function AdminWebsiteContentPage() {
  const [selectedPageKey, setSelectedPageKey] = useState(PAGE_OPTIONS[0].key);
  const [blocks, setBlocks] = useState<WebsiteContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newSectionKey, setNewSectionKey] = useState("hero");
  const [showPreview, setShowPreview] = useState(true);

  const selectedPage = useMemo(
    () => PAGE_OPTIONS.find((page) => page.key === selectedPageKey) ?? PAGE_OPTIONS[0],
    [selectedPageKey]
  );

  const sortedBlocks = useMemo(() => {
    return [...blocks].sort((a, b) => {
      const sortDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
      if (sortDiff !== 0) return sortDiff;
      return a.section_key.localeCompare(b.section_key);
    });
  }, [blocks]);

  async function loadBlocks(pageKey: string) {
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const response = await fetch(
        `/api/admin/website-content?pageKey=${encodeURIComponent(pageKey)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Inhalte konnten nicht geladen werden.");
      }

      const data = await response.json();
      setBlocks(normalizeApiBlocks(data));
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Beim Laden der Inhalte ist ein unbekannter Fehler aufgetreten."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBlocks(selectedPageKey);
  }, [selectedPageKey]);

  function updateBlock(clientKey: string, partial: Partial<WebsiteContentBlock>) {
    setBlocks((currentBlocks) =>
      currentBlocks.map((block) =>
        block._client_key === clientKey
          ? {
              ...block,
              ...partial,
            }
          : block
      )
    );
  }

  async function saveBlock(block: WebsiteContentBlock) {
    setSavingKey(block._client_key);
    setStatusMessage(null);
    setErrorMessage(null);

    const payload = {
      id: block.id,
      page_key: block.page_key,
      section_key: block.section_key,
      content: block.content ?? {},
      sort_order: Number(block.sort_order ?? 0),
      is_active: Boolean(block.is_active),
    };

    try {
      const response = await fetch("/api/admin/website-content", {
        method: block.id ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const fallbackResponse = await fetch("/api/admin/website-content", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!fallbackResponse.ok) {
          const text = await fallbackResponse.text();
          throw new Error(text || "Inhalt konnte nicht gespeichert werden.");
        }
      }

      setStatusMessage(`"
“${block.section_key}“ wurde gespeichert.`);
      await loadBlocks(selectedPageKey);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Beim Speichern ist ein unbekannter Fehler aufgetreten."
      );
    } finally {
      setSavingKey(null);
    }
  }

  function addLocalBlock() {
    const sectionKey = newSectionKey.trim();

    if (!sectionKey) {
      setErrorMessage("Bitte gib einen Section-Key ein.");
      return;
    }

    const alreadyExists = blocks.some(
      (block) => block.page_key === selectedPageKey && block.section_key === sectionKey
    );

    if (alreadyExists) {
      setErrorMessage("Diese Section existiert für diese Seite bereits.");
      return;
    }

    const nextBlock: WebsiteContentBlock = {
      _client_key: createClientKey(),
      page_key: selectedPageKey,
      section_key: sectionKey,
      content: createDefaultContent(sectionKey, selectedPageKey),
      sort_order: blocks.length + 1,
      is_active: true,
    };

    setBlocks((currentBlocks) => [...currentBlocks, nextBlock]);
    setStatusMessage(
      `Neue Section "
“${sectionKey}“ wurde lokal angelegt. Bitte anschließend speichern.`
    );
    setErrorMessage(null);
  }

  return (
    <main className="min-h-screen bg-[#F3F6F9] px-4 py-8 text-[#071832] md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8">
        <section className="overflow-hidden rounded-[2rem] bg-[#071832] shadow-2xl shadow-slate-300">
          <div className="grid gap-6 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-8">
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-[0.24em] text-red-200">
                BSS Admin
              </p>
              <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                Website-Inhalte bearbeiten
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier bearbeitest Du die öffentlichen Inhalte der neuen
                BSS-Bestellung.de-Website. Die wichtigsten Bereiche sind als Formulare
                gepflegt — inklusive Live-Vorschau direkt im Editor.
              </p>
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
              <p className="text-sm font-bold text-blue-100">Aktive Seite</p>
              <p className="mt-2 text-2xl font-black">{selectedPage.label}</p>
              <p className="mt-2 text-sm leading-6 text-blue-100">
                {selectedPage.description}
              </p>
              <a
                href={selectedPage.publicPath}
                target="_blank"
                className="mt-5 inline-flex rounded-full bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-blue-50"
              >
                Öffentliche Seite öffnen
              </a>
            </div>
          </div>
        </section>

        <section className="grid gap-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_auto_auto] md:items-end">
          <label className="block">
            <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Seite auswählen
            </span>
            <select
              value={selectedPageKey}
              onChange={(event) => setSelectedPageKey(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
            >
              {PAGE_OPTIONS.map((page) => (
                <option key={page.key} value={page.key}>
                  {page.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setShowPreview((current) => !current)}
            className="rounded-full bg-[#374B64] px-5 py-3 text-sm font-black text-white transition hover:bg-[#071832]"
          >
            {showPreview ? "Vorschau ausblenden" : "Vorschau anzeigen"}
          </button>

          <button
            type="button"
            onClick={() => loadBlocks(selectedPageKey)}
            className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
          >
            Neu laden
          </button>
        </section>

        {statusMessage ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-900">
            {statusMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-900">
            {errorMessage}
          </div>
        ) : null}

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Neue Section
              </p>
              <h2 className="mt-1 text-xl font-black text-[#071832]">
                Inhalt für diese Seite hinzufügen
              </h2>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <input
                value={newSectionKey}
                onChange={(event) => setNewSectionKey(event.target.value)}
                list="section-suggestions"
                placeholder="z. B. hero, services, categories"
                className="min-w-[260px] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
              />

              <datalist id="section-suggestions">
                {DEFAULT_SECTIONS.map((section) => (
                  <option key={section} value={section} />
                ))}
              </datalist>

              <button
                type="button"
                onClick={addLocalBlock}
                className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Section anlegen
              </button>
            </div>
          </div>

          <p className="text-sm leading-6 text-slate-600">
            Neue Sections werden zuerst nur lokal eingefügt. Danach bitte im jeweiligen Block auf{" "}
            <strong>"
“Speichern“</strong> klicken.
          </p>
        </section>

        {loading ? (
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-bold text-slate-600">Inhalte werden geladen...</p>
          </section>
        ) : sortedBlocks.length === 0 ? (
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-black text-[#071832]">
              Für diese Seite sind noch keine Inhalte vorhanden.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Lege oben eine neue Section an und speichere sie anschließend.
            </p>
          </section>
        ) : (
          <section className="grid gap-6">
            {sortedBlocks.map((block) => {
              const isSaving = savingKey === block._client_key;

              return (
                <article
                  key={block._client_key}
                  className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
                >
                  <div className="border-b border-slate-200 bg-[#F8FBFD] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#071832] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-white">
                            {block.section_key}
                          </span>

                          <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                            {getEditorLabel(block)}
                          </span>

                          {!block.id ? (
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                              noch nicht gespeichert
                            </span>
                          ) : null}

                          {!block.is_active ? (
                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                              deaktiviert
                            </span>
                          ) : null}
                        </div>

                        <h3 className="text-2xl font-black text-[#071832]">
                          {getEditorLabel(block)}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => saveBlock(block)}
                        disabled={isSaving}
                        className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSaving ? "Speichert..." : "Speichern"}
                      </button>
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-3">
                      <Field
                        label="Page-Key"
                        value={block.page_key}
                        onChange={(value) => updateBlock(block._client_key, { page_key: value })}
                      />

                      <Field
                        label="Section-Key"
                        value={block.section_key}
                        onChange={(value) =>
                          updateBlock(block._client_key, { section_key: value })
                        }
                      />

                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                          Sortierung
                        </span>
                        <input
                          type="number"
                          value={Number(block.sort_order ?? 0)}
                          onChange={(event) =>
                            updateBlock(block._client_key, {
                              sort_order: Number(event.target.value),
                            })
                          }
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                        />
                      </label>
                    </div>

                    <label className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <input
                        type="checkbox"
                        checked={block.is_active}
                        onChange={(event) =>
                          updateBlock(block._client_key, {
                            is_active: event.target.checked,
                          })
                        }
                        className="h-5 w-5 rounded border-slate-300 text-[#AF1B14]"
                      />
                      <span className="text-sm font-semibold text-slate-800">
                        Section ist aktiv und darf öffentlich ausgespielt werden
                      </span>
                    </label>
                  </div>

                  <div className={showPreview ? "grid gap-5 p-5 xl:grid-cols-[1fr_0.85fr]" : "p-5"}>
                    <BlockContentEditor
                      block={block}
                      onChange={(content) => updateBlock(block._client_key, { content })}
                    />

                    {showPreview ? <BlockPreview block={block} /> : null}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

