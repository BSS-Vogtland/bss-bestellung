"use client";

import { useMemo, useState } from "react";

type ClassicPriceTier = {
  id: string;
  quantity_label: string;
  price_label: string;
  sort_order: number;
};

type ClassicProduct = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: string | null;
  description: string | null;
  image_url: string | null;
  features: string[];
  product_kind: string;
  unit_label: string | null;
  request_hint: string | null;
  sort_order: number;
  is_active: boolean;
  classic_product_price_tiers: ClassicPriceTier[];
};

type CartItem = {
  localId: string;

  productId: string;
  priceTierId: string | null;

  productSlug: string;
  productTitle: string;
  productSubtitle: string | null;
  category: string | null;

  quantity: number;
  unitLabel: string | null;

  selectedPriceTierLabel: string | null;
  selectedPriceLabel: string | null;

  deviceName: string;
  cartridgeType: string;
  colorSelection: string;
  saverSet: boolean;

  itemNote: string;
};

type ClassicOrderFormProps = {
  products: ClassicProduct[];
};

function createLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getProductDisplayName(product: ClassicProduct) {
  return product.subtitle ? `${product.title} â€“ ${product.subtitle}` : product.title;
}

function normalizeQuantity(value: string) {
  const parsed = Number(value.replace(",", "."));

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 1;
  }

  return parsed;
}

function ProductOrderCard({
  product,
  onAdd,
}: {
  product: ClassicProduct;
  onAdd: (item: CartItem) => void;
}) {
  const tiers = product.classic_product_price_tiers ?? [];
  const firstTier = tiers[0] ?? null;

  const [quantity, setQuantity] = useState("1");
  const [priceTierId, setPriceTierId] = useState(firstTier?.id ?? "");

  const [deviceName, setDeviceName] = useState("");
  const [cartridgeType, setCartridgeType] = useState("Original");
  const [colorSelection, setColorSelection] = useState("K/BK - Schwarz");
  const [saverSet, setSaverSet] = useState(false);
  const [itemNote, setItemNote] = useState("");

  const selectedTier = tiers.find((tier) => tier.id === priceTierId) ?? firstTier;

  function handleAdd() {
    if (product.product_kind === "request" && !deviceName.trim()) {
      window.alert("Bitte gib bei Toner/Tinte den GerÃ¤tenamen an.");
      return;
    }

    const item: CartItem = {
      localId: createLocalId(),

      productId: product.id,
      priceTierId: selectedTier?.id ?? null,

      productSlug: product.slug,
      productTitle: product.title,
      productSubtitle: product.subtitle,
      category: product.category,

      quantity: normalizeQuantity(quantity),
      unitLabel: product.unit_label,

      selectedPriceTierLabel:
        product.product_kind === "priced" ? selectedTier?.quantity_label ?? null : null,
      selectedPriceLabel:
        product.product_kind === "priced" ? selectedTier?.price_label ?? null : null,

      deviceName: product.product_kind === "request" ? deviceName.trim() : "",
      cartridgeType: product.product_kind === "request" ? cartridgeType : "",
      colorSelection: product.product_kind === "request" ? colorSelection : "",
      saverSet: product.product_kind === "request" ? saverSet : false,

      itemNote: itemNote.trim(),
    };

    onAdd(item);

    if (product.product_kind === "request") {
      setDeviceName("");
      setSaverSet(false);
      setItemNote("");
    }

    window.alert("Produkt wurde zur Anfrage hinzugefÃ¼gt.");
  }

  return (
    <article className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-white shadow-[0_18px_45px_rgba(7,24,50,0.05)]">
      <div className="grid gap-0 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="relative min-h-[260px] bg-[#F3F6F9]">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={getProductDisplayName(product)}
              className="h-full min-h-[260px] w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[260px] items-center justify-center p-8 text-center">
              <div>
                <p className="text-4xl font-black text-[#071832]">{product.title}</p>
                {product.subtitle ? (
                  <p className="mt-3 text-xl font-semibold text-[#374B64]">
                    {product.subtitle}
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
            {product.category || "Klassiker"}
          </p>

          <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#071832]">
            {product.title}
          </h3>

          {product.subtitle ? (
            <p className="mt-1 text-xl font-semibold text-[#AF1B14]">
              {product.subtitle}
            </p>
          ) : null}

          {product.description ? (
            <p className="mt-4 text-sm leading-7 text-[#5B6672]">
              {product.description}
            </p>
          ) : null}

          {product.features.length > 0 ? (
            <div className="mt-5 grid gap-2">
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
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                />
              </label>

              {product.product_kind === "priced" && tiers.length > 0 ? (
                <label className="block">
                  <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                    Preisstaffel
                  </span>
                  <select
                    value={priceTierId}
                    onChange={(event) => setPriceTierId(event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                  >
                    {tiers.map((tier) => (
                      <option key={tier.id} value={tier.id}>
                        {tier.quantity_label} Â· {tier.price_label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              {product.product_kind === "request" ? (
                <div className="grid gap-4">
                  <label className="block">
                    <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                      GerÃ¤tename *
                    </span>
                    <input
                      value={deviceName}
                      onChange={(event) => setDeviceName(event.target.value)}
                      placeholder="z. B. Kyocera Ecosys M5526cdn"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                    />
                  </label>

                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                        Variante
                      </span>
                      <select
                        value={cartridgeType}
                        onChange={(event) => setCartridgeType(event.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                      >
                        <option value="Original">Original</option>
                        <option value="Alternative">Alternative</option>
                        <option value="Original oder Alternative anbieten">
                          Original oder Alternative anbieten
                        </option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                        Farbe
                      </span>
                      <select
                        value={colorSelection}
                        onChange={(event) => setColorSelection(event.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                      >
                        <option value="K/BK - Schwarz">K/BK - Schwarz</option>
                        <option value="C - Cyan / Blau">C - Cyan / Blau</option>
                        <option value="M - Magenta / Rot">M - Magenta / Rot</option>
                        <option value="Y - Yellow / Gelb">Y - Yellow / Gelb</option>
                        <option value="Spar-Set / alle Farben">Spar-Set / alle Farben</option>
                      </select>
                    </label>
                  </div>

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <input
                      type="checkbox"
                      checked={saverSet}
                      onChange={(event) => setSaverSet(event.target.checked)}
                      className="h-5 w-5 rounded border-slate-300"
                    />
                    <span className="text-sm font-bold text-[#071832]">
                      Spar-Set prÃ¼fen/anbieten
                    </span>
                  </label>
                </div>
              ) : null}

              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Hinweis zur Position
                </span>
                <textarea
                  value={itemNote}
                  onChange={(event) => setItemNote(event.target.value)}
                  rows={3}
                  placeholder="Optionaler Hinweis..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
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
                className="rounded-2xl bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#AF1B14]"
              >
                Zur Anfrage hinzufÃ¼gen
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
            Sammelanfrage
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
          FÃ¼ge links Produkte hinzu. Du kannst mehrere Klassiker in einer Anfrage
          sammeln und gemeinsam absenden.
        </div>
      ) : (
        <div className="grid max-h-[520px] gap-3 overflow-auto pr-1">
          {cartItems.map((item) => (
            <div
              key={item.localId}
              className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-[#071832]">
                    {item.productTitle}
                    {item.productSubtitle ? ` â€“ ${item.productSubtitle}` : ""}
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    Menge: {item.quantity}
                    {item.unitLabel ? ` ${item.unitLabel}` : ""}
                  </p>

                  {item.selectedPriceTierLabel || item.selectedPriceLabel ? (
                    <p className="mt-1 text-sm font-semibold text-[#AF1B14]">
                      {[item.selectedPriceTierLabel, item.selectedPriceLabel]
                        .filter(Boolean)
                        .join(" Â· ")}
                    </p>
                  ) : null}

                  {item.deviceName ? (
                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      GerÃ¤t: {item.deviceName}
                      <br />
                      Variante: {item.cartridgeType || "Nicht angegeben"}
                      <br />
                      Farbe: {item.colorSelection || "Nicht angegeben"}
                      <br />
                      Spar-Set: {item.saverSet ? "Ja" : "Nein"}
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

export default function ClassicOrderForm({ products }: ClassicOrderFormProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [customerType, setCustomerType] = useState("Firma / Einrichtung");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [customerNumber, setCustomerNumber] = useState("");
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
    const confirmed = window.confirm("MÃ¶chtest Du die komplette Sammelanfrage leeren?");
    if (!confirmed) return;
    setCartItems([]);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setResultMessage("");
    setResultType("");

    if (cartItems.length === 0) {
      window.alert("Bitte fÃ¼ge mindestens ein Produkt zur Anfrage hinzu.");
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
      const response = await fetch("/api/classic-orders", {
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
          customerNumber,
          customerNote,
          items: cartItems.map((item) => ({
            productId: item.productId,
            priceTierId: item.priceTierId,

            productSlug: item.productSlug,
            productTitle: item.productTitle,
            productSubtitle: item.productSubtitle,
            category: item.category,

            quantity: item.quantity,
            unitLabel: item.unitLabel,

            selectedPriceTierLabel: item.selectedPriceTierLabel,
            selectedPriceLabel: item.selectedPriceLabel,

            deviceName: item.deviceName,
            cartridgeType: item.cartridgeType,
            colorSelection: item.colorSelection,
            saverSet: item.saverSet,

            itemNote: item.itemNote,
          })),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Die Anfrage konnte nicht gesendet werden.");
      }

      setResultType("success");
      setResultMessage(
        data?.orderNumber
          ? `Deine Klassiker-Anfrage wurde gesendet. Vorgangsnummer: ${data.orderNumber}`
          : "Deine Klassiker-Anfrage wurde gesendet."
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
              Produkte auswÃ¤hlen
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Mehrere Klassiker direkt sammeln und gemeinsam anfragen.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5B6672] sm:text-base">
              WÃ¤hle Menge, Preisstaffel oder die nÃ¶tigen Toner-/Tintenangaben direkt am
              Produkt. Danach sendest Du alles gesammelt als eine Anfrage an BSS.
            </p>
          </div>

          <div className="grid gap-6">
            {sortedProducts.map((product) => (
              <ProductOrderCard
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
                  Kundennummer
                </span>
                <input
                  value={customerNumber}
                  onChange={(event) => setCustomerNumber(event.target.value)}
                  placeholder="Optional"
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
                  placeholder="Optionaler Hinweis zur gesamten Anfrage..."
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
                {submitting ? "Sendet..." : "Klassiker-Anfrage senden"}
              </button>

              <p className="text-xs leading-5 text-slate-500">
                Deine Anfrage wird mit allen Positionen gespeichert und kann spÃ¤ter im
                Adminbereich fÃ¼r Warenwirtschaft/Export weiterverarbeitet werden.
              </p>
            </form>
          </section>
        </div>
      </div>
    </section>
  );
}

