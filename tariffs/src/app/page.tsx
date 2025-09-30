"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Tariff = {
  id: string;
  period: string;
  price: number;
  full_price: number;
  is_best: boolean;
  text: string;
};

const API_URL = "https://t-core.fit-hub.pro/Test/GetTariffs";

export default function Page() {
  const [tariffs, setTariffs] = useState<Tariff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [acceptChecked, setAcceptChecked] = useState(false);
  const [acceptTouched, setAcceptTouched] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(120);
  const isEndingSoon = secondsLeft <= 30 && secondsLeft > 0;
  const isExpired = secondsLeft === 0;
  const prevSecondsRef = useRef(secondsLeft);
  const [justExpired, setJustExpired] = useState(false);

  useEffect(() => {
    let cancel = false;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(API_URL, { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data: Tariff[] = await res.json();
        if (!cancel) {
          setTariffs(data);
          const best = data.find((t) => t.is_best) ?? data[0];
          setSelectedId(best?.id ?? null);
        }
      } catch (e: any) {
        if (!cancel) setError(e?.message ?? "Ошибка загрузки");
      } finally {
        if (!cancel) setLoading(false);
      }
    }
    load();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000
    );
    return () => clearInterval(id);
  }, [secondsLeft]);

  useEffect(() => {
    const prev = prevSecondsRef.current;
    if (prev > 0 && secondsLeft === 0) {
      setJustExpired(true);
      // Сбросим флаг после завершения анимации, чтобы не держать класс постоянно
      const to = setTimeout(() => setJustExpired(false), 1200);
      return () => clearTimeout(to);
    }
    prevSecondsRef.current = secondsLeft;
  }, [secondsLeft]);

  const handleBuy = useCallback(() => {
    setAcceptTouched(true);
    if (!acceptChecked) return;
    // В реальном проекте: переход к оплате. Здесь просто alert.
    alert("Переход к оплате");
  }, [acceptChecked]);

  const formatTime = (s: number) => {
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const sortedTariffs = useMemo(() => {
    const list = [...tariffs];
    list.sort((a, b) => Number(b.is_best) - Number(a.is_best));
    return list;
  }, [tariffs]);

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-0 z-50 h-[var(--header-height)] bg-white/80 backdrop-blur border-b">
        <div className="mx-auto max-w-6xl h-full px-4 flex items-center justify-between">
          <div className="font-semibold text-lg md:text-xl">Тарифы</div>
          <div
            className={`flex items-center gap-2 text-sm ${
              isExpired
                ? "text-gray-500"
                : isEndingSoon
                ? "text-red-600"
                : "text-gray-900"
            }`}
          >
            <span>Скидка истекает через</span>
            <span
              className={`font-mono tabular-nums px-2 py-1 rounded ${
                isEndingSoon
                  ? "animate-blink border border-red-300"
                  : "border border-gray-200"
              }`}
            >
              {formatTime(secondsLeft)}
            </span>
          </div>
        </div>
      </header>
      <div className="header-spacer" />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {loading && <div>Загрузка...</div>}
        {error && <div className="text-red-600">{error}</div>}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {sortedTariffs.map((t, idx) => {
              const isSelected = selectedId === t.id;
              const discount = Math.max(
                0,
                Math.round((1 - t.price / t.full_price) * 100)
              );
              const priceToShow = isExpired ? t.full_price : t.price;
              const showDiscount = !isExpired && discount > 0;
              return (
                <div
                  key={t.id}
                  className={`relative rounded-2xl border p-5 transition shadow-sm ${
                    isSelected
                      ? "border-brand-primary ring-2 ring-brand-primary"
                      : "border-gray-200 hover:shadow-md"
                  } ${
                    t.is_best
                      ? "md:col-span-1 md:-translate-y-1 md:shadow-lg md:border-2"
                      : ""
                  }`}
                >
                  {t.is_best && (
                    <div className="absolute -top-3 left-5 rounded-full bg-brand-primary text-white text-xs md:text-sm px-3 md:px-4 py-1 md:py-1.5 shadow">
                      Лучший выбор
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-lg md:text-xl font-semibold">
                        {t.period}
                      </div>
                      <div className="text-sm text-gray-500 md:mt-0.5">
                        {t.text}
                      </div>
                    </div>
                    <input
                      type="radio"
                      aria-label="Выбрать тариф"
                      checked={isSelected}
                      onChange={() => setSelectedId(t.id)}
                      className="h-5 w-5 accent-brand-primary"
                    />
                  </div>

                  <div className="mt-4 flex items-end gap-3">
                    <div className="text-3xl md:text-4xl font-bold tabular-nums">
                      {priceToShow}₽
                    </div>
                    <div
                      className={`flex items-end gap-2 transform transition-all duration-500 ${
                        isExpired ? "opacity-0 -translate-y-1" : "opacity-100"
                      }`}
                      style={{ transitionDelay: `${idx * 120}ms` }}
                    >
                      {showDiscount && (
                        <>
                          <div className="text-sm line-through text-gray-400">
                            {t.full_price}₽
                          </div>
                          <div className="text-xs font-semibold text-emerald-600 bg-emerald-50 rounded px-2 py-1">
                            -{discount}%
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={handleBuy}
                    className={`mt-5 w-full rounded-xl px-4 py-3 text-white font-semibold transition ${
                      !acceptChecked ? "animate-blink" : ""
                    } ${
                      isSelected
                        ? "bg-brand-primary hover:brightness-110"
                        : "bg-gray-800 hover:brightness-110"
                    }`}
                  >
                    Купить
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 flex items-start gap-3">
          <input
            id="accept"
            type="checkbox"
            checked={acceptChecked}
            onChange={(e) => setAcceptChecked(e.target.checked)}
            className={`mt-1 h-5 w-5 accent-brand-primary ${
              acceptTouched && !acceptChecked
                ? "ring-2 ring-red-500 animate-pulseRed"
                : ""
            }`}
          />
          <label htmlFor="accept" className="text-sm text-gray-700">
            Я соглашаюсь с условиями оферты
          </label>
        </div>

        {isExpired && (
          <div className="mt-6 text-sm text-gray-600">
            Срок действия скидки истек. Доступны цены без скидки.
          </div>
        )}
      </main>
    </div>
  );
}
