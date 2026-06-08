"use client";

import { useMemo, useState } from "react";

type TechProduct = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  condition_label: string | null;
  manufacturer: string | null;
  model: string | null;
  short_description: string | null;
  description: string | null;
  price_label: string | null;
  original_price_label: string | null;
  vat_hint: string | null;
  availability_status: string;
  availability_note: string | null;
  image_url: string | null;
  image_note: string | null;
  features: string[];
  included_services: string[];
  optional_services: string[];
  request_hint: string | null;
  sort_order: number;
  is_active: boolean;
};

type CartItem = {
  localId: string;

  productId: string;
  productSlug: string;
  productTitle: string;
  category: string | null;
  conditionLabel: string | null;

  quantity: number;

  priceLabel: string | null;
  originalPriceLabel: string | null;

  itemNote: string;
};

type TechInquiryFormProps = {
  products: TechProduct[];
};

function createLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeQuantity(value: string) {
  const parsed = Number(value.replace(",", "."));

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 1;
  }

  return parsed;
}

function availabilityLabel(status: string) {
  if (status === "available") return "VerfÃ¼gbar";
  if (status === "reserved") return "Reserviert";
  if (status === "sold") return "Verkauft";
  if (status === "on_request") return "Auf Anfrage";
  return status;
}

function availabilityClass(status: string) {
  if (status === "available") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
  }

  if (status === "reserved") {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-100";
  }

  if (status === "sold") {
    return "bg-red-50 text-red-700 ring-1 ring-red-100";
  }

  return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
}

function ProductInquiryCard({
  product,
  onAdd,
}: {
  product: TechProduct;
  onAdd: (item: CartItem) => void;
}) {
  const [quantity, setQuantity] = useState("1");
  const [itemNote, setItemNote] = useState("");

  function handleAdd() {
    const item: CartItem = {
      localId: createLocalId(),

      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      category: product.category,
      conditionLabel: product.condition_label,

      quantity: normalizeQuantity(quantity),

      priceLabel: product.price_label,
      originalPriceLabel: product.original_price_label,

      itemNote: itemNote.trim(),
    };

    onAdd(item);
    setItemNote("");

    window.alert("Technik-Produkt wurde zur Anfrage hinzugefÃ¼gt.");
  }

  const isSold = product.availability_status === "sold";

  return (
    <article className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-white shadow-[0_18px_45px_rgba(7,24,50,0.05)]">
      <div className="grid gap-0 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="relative min-h-[300px] bg-[#F3F6F9]">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.title}
              className="h-full min-h-[300px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center bg-[#071832] p-8 text-center text-white">
              <div>
                <p className="text-4xl font-black">{product.manufacturer || "BSS"}</p>
                <p className="mt-3 text-xl font-semibold">{product.model || product.title}</p>
              </div>
            </div>
          )}

          {product.image_note ? (
            <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-[#071832] shadow-sm">
              {product.image_note}
            </div>
          ) : null}
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-black ${availabilityClass(product.availability_status)}`}>
              {availabilityLabel(product.availability_status)}
            </span>

            {product.condition_label ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                {product.condition_label}
              </span>
            ) : null}

            {product.category ? (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700 ring-1 ring-blue-100">
                {product.category}
              </span>
            ) : null}
          </div>

          <h3 className="text-2xl font-black tracking-[-0.02em] text-[#071832]">
            {product.title}
          </h3>

          {product.short_description ? (
            <p className="mt-3 text-sm leading-7 text-[#5B6672]">
              {product.short_description}
            </p>
          ) : null}

          <div className="mt-5 rounded-[22px] border border-red-100 bg-red-50 px-5 py-4">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-red-700">
              Preis
            </p>

            <div className="mt-2 flex flex-wrap items-end gap-3">
              <p className="text-3xl font-black text-[#AF1B14]">
                {product.price_label || "Preis auf Anfrage"}
              </p>

              {product.vat_hint ? (
                <p className="pb-1 text-sm font-bold text-red-800">
                  {product.vat_hint}
                </p>
              ) : null}
            </div>

            {product.original_price_label ? (
              <p className="mt-2 text-sm font-semibold text-red-900/70">
                {product.original_price_label}
              </p>
            ) : null}
          </div>

          {product.features.length > 0 ? (
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {product.features.map((feature) => (
                <div
                  key={feature}
                  className="rounded-2xl border border-[#D6DEE6] bg-[#F8FBFD] px-4 py-2 text-sm font-medium text-[#374B64]"
                >
                  {feature}
                </div>
              ))}
            </div>
          ) : null}

          {product.description ? (
            <p className="mt-5 text-sm leading-7 text-[#5B6672]">
              {product.description}
            </p>
          ) : null}

          {product.included_services.length > 0 ? (
            <div className="mt-5 rounded-[22px] border border-slate-200 bg-[#F8FBFD] p-5">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Inklusive
              </p>
              <div className="grid gap-2">
                {product.included_services.map((service) => (
                  <div key={service} className="text-sm font-semibold text-[#071832]">
                    âœ“ {service}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {product.optional_services.length > 0 ? (
            <div className="mt-4 rounded-[22px] border border-blue-100 bg-blue-50 p-5">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-blue-700">
                Optional mÃ¶glich
              </p>
              <div className="grid gap-2">
                {product.optional_services.map((service) => (
                  <div key={service} className="text-sm font-semibold text-blue-900">
                    + {service}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 rounded-[24px] border border-[#D6DEE6] bg-[#F8FBFD] p-5">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-[#5C6E84]">
              Direkt anfragen
            </p>

            <div className="grid gap-4">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Menge
                </span>
                <input
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  inputMode="decimal"
                  disabled={isSold}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Hinweis zur Position
                </span>
                <textarea
                  value={itemNote}
                  onChange={(event) => setItemNote(event.target.value)}
                  rows={3}
                  disabled={isSold}
                  placeholder="z. B. Windows 11 Pro, Officepaket, Einrichtung vor Ort..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                />
              </label>

              {product.request_hint ? (
                <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-900">
                  {product.request_hint}
                </div>
              ) : null}

              <button
                type="button"
                onClick={handleAdd}
                disabled={isSold}
                className="rounded-2xl bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#AF1B14] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSold ? "Aktuell nicht verfÃ¼gbar" : "Zur Technik-Anfrage hinzufÃ¼gen"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function CartPanel({
  cartItems,
  onRemove,
  onClear,
}: {
  cartItems: CartItem[];
  onRemove: (localId: string) => void;
  onClear: () => void;
}) {
  return (
    <section className="rounded-[30px] border border-[#D6DEE6] bg-white p-5 shadow-[0_18px_45px_rgba(7,24,50,0.06)]">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
            Technik-Anfrage
          </p>
          <h2 className="mt-1 text-2xl font-black text-[#071832]">
            {cartItems.length} Position{cartItems.length === 1 ? "" : "en"}
          </h2>
        </div>

        {cartItems.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="rounded-full border border-red-200 bg-red-50 px-3 py-2 text-xs font-black text-red-700 transition hover:bg-red-100"
          >
            Leeren
          </button>
        ) : null}
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] p-5 text-sm leading-6 text-slate-600">
          FÃ¼ge links Technik-Produkte hinzu. Du kannst mehrere GerÃ¤te in einer Anfrage sammeln.
        </div>
      ) : (
        <div className="grid gap-3">
          {cartItems.map((item) => (
            <div
              key={item.localId}
              className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-[#071832]">{item.productTitle}</p>

                  <p className="mt-1 text-sm text-slate-600">
                    Menge: {item.quantity}
                  </p>

                  {item.priceLabel ? (
                    <p className="mt-1 text-sm font-semibold text-[#AF1B14]">
                      {item.priceLabel}
                      {item.originalPriceLabel ? ` Â· ${item.originalPriceLabel}` : ""}
                    </p>
                  ) : null}

                  {item.conditionLabel ? (
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Zustand: {item.conditionLabel}
                    </p>
                  ) : null}

                  {item.itemNote ? (
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Hinweis: {item.itemNote}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(item.localId)}
                  className="rounded-full border border-red-200 bg-white px-3 py-2 text-xs font-black text-red-700 transition hover:bg-red-50"
                >
                  Entfernen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function TechInquiryForm({ products }: TechInquiryFormProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [customerType, setCustomerType] = useState("Firma / Einrichtung");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultType, setResultType] = useState<"success" | "error" | "">("");

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => a.sort_order - b.sort_order);
  }, [products]);

  function addToCart(item: CartItem) {
    setCartItems((current) => [...current, item]);
  }

  function removeFromCart(localId: string) {
    setCartItems((current) => current.filter((item) => item.localId !== localId));
  }

  function clearCart() {
    const confirmed = window.confirm("MÃ¶chtest Du die komplette Technik-Anfrage leeren?");
    if (!confirmed) return;
    setCartItems([]);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setResultMessage("");
    setResultType("");

    if (cartItems.length === 0) {
      window.alert("Bitte fÃ¼ge mindestens ein Technikprodukt zur Anfrage hinzu.");
      return;
    }

    if (!contactName.trim()) {
      window.alert("Bitte gib einen Ansprechpartner ein.");
      return;
    }

    if (!email.trim() || !email.includes("@") || !email.includes(".")) {
      window.alert("Bitte gib eine gÃ¼ltige E-Mail-Adresse ein.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/tech-inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerType,
          companyName,
          contactName,
          email,
          phone,
          customerNote,
          items: cartItems.map((item) => ({
            productId: item.productId,

            productSlug: item.productSlug,
            productTitle: item.productTitle,
            category: item.category,
            conditionLabel: item.conditionLabel,

            quantity: item.quantity,

            priceLabel: item.priceLabel,
            originalPriceLabel: item.originalPriceLabel,

            itemNote: item.itemNote,
          })),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Die Technik-Anfrage konnte nicht gesendet werden.");
      }

      setResultType("success");
      setResultMessage(
        data?.inquiryNumber
          ? `Deine Technik-Anfrage wurde gesendet. Vorgangsnummer: ${data.inquiryNumber}`
          : "Deine Technik-Anfrage wurde gesendet."
      );

      setCartItems([]);
      setCustomerNote("");
    } catch (error) {
      setResultType("error");
      setResultMessage(
        error instanceof Error
          ? error.message
          : "Beim Senden ist ein unbekannter Fehler aufgetreten."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
        <div>
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              Technik auswÃ¤hlen
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Mehrere Technikprodukte sammeln und gemeinsam anfragen.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5B6672] sm:text-base">
              WÃ¤hle verfÃ¼gbare GerÃ¤te aus, trage Menge und Hinweise ein und sende alles gesammelt als Technik-Anfrage an BSS.
            </p>
          </div>

          <div className="grid gap-6">
            {sortedProducts.map((product) => (
              <ProductInquiryCard
                key={product.id}
                product={product}
                onAdd={addToCart}
              />
            ))}
          </div>
        </div>

        <div className="grid gap-6 self-start">
          <CartPanel
            cartItems={cartItems}
            onRemove={removeFromCart}
            onClear={clearCart}
          />

          <section className="rounded-[30px] border border-[#D6DEE6] bg-white p-5 shadow-[0_18px_45px_rgba(7,24,50,0.06)]">
            <div className="mb-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Kundendaten
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#071832]">
                Anfrage absenden
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Kundentyp
                </span>
                <select
                  value={customerType}
                  onChange={(event) => setCustomerType(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                >
                  <option>Firma / Einrichtung</option>
                  <option>Privatkunde</option>
                  <option>Schule / Verwaltung</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Firma / Einrichtung
                </span>
                <input
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Ansprechpartner *
                </span>
                <input
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  E-Mail *
                </span>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type="email"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Telefon
                </span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Hinweis zur Anfrage
                </span>
                <textarea
                  value={customerNote}
                  onChange={(event) => setCustomerNote(event.target.value)}
                  rows={4}
                  placeholder="Optionaler Hinweis zur gesamten Technik-Anfrage..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                />
              </label>

              {resultMessage ? (
                <div
                  className={
                    resultType === "success"
                      ? "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                      : "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900"
                  }
                >
                  {resultMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="rounded-2xl bg-[#AF1B14] px-5 py-4 text-sm font-black text-white transition hover:bg-[#90140F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Sendet..." : "Technik-Anfrage senden"}
              </button>

              <p className="text-xs leading-5 text-slate-500">
                Die Anfrage ist keine automatische Bestellung. BSS prÃ¼ft VerfÃ¼gbarkeit, Zustand und gewÃ¼nschte Zusatzleistungen.
              </p>
            </form>
          </section>
        </div>
      </div>
    </section>
  );
}

