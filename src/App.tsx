import { useEffect, useMemo, useState } from 'react';
import { PointCard } from './components/PointCard';
import { loadRegistry, searchPickupPoints, validatePickupPoint } from './services/registry';
import type { PickupPoint, PickupPointRegistry } from './types/pickupPoint';

export default function App() {
  const [registry, setRegistry] = useState<PickupPointRegistry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [selectedCode, setSelectedCode] = useState('');
  const [donePoint, setDonePoint] = useState<PickupPoint | null>(null);

  // Загружаем реестр. Эту функцию также вызывает кнопка повтора
  async function getData() {
    setLoading(true);
    setError('');
    setRegistry(null);
    setSelectedCode('');
    setDonePoint(null);

    try {
      const data = await loadRegistry();
      setRegistry(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Неизвестная ошибка');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void getData();
  }, []);

  // Ищем только среди доступных пунктов из реестра
  const results = useMemo(() => {
    if (!registry) return [];
    return searchPickupPoints(registry.points, text);
  }, [registry, text]);

  const selectedPoint = registry?.points.find((point) => point.code === selectedCode) ?? null;

  // При любом изменении текста старый выбор сбрасывается
  function updateText(value: string) {
    setText(value);
    setSelectedCode('');
    setDonePoint(null);
  }

  function choosePoint(code: string) {
    setSelectedCode(code);
    setDonePoint(null);
  }

  // Перед подтверждением ещё раз проверяем код и доступность в реестре
  function confirmPoint() {
    if (!registry || !selectedCode) return;

    try {
      setDonePoint(validatePickupPoint(registry.points, selectedCode));
    } catch {
      setDonePoint(null);
    }
  }

  const dateText = registry
    ? new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(`${registry.checkedAt}T12:00:00`))
    : '';

  return (
    <main className="page">
      <header className="header">
        <a className="brand" href="#top">СДЭК</a>
      </header>

      <section className="main" id="top">
        <h1>Выбор ПВЗ</h1>

        {loading && <p className="message">Загрузка списка пунктов...</p>}

        {!loading && error && (
          <div className="error-box" role="alert">
            <p>Не удалось загрузить список пунктов.</p>
            <p>{error}</p>
            <button className="plain-button" type="button" onClick={() => void getData()}>
              Повторить загрузку
            </button>
          </div>
        )}

        {!loading && registry && (
          <>
            <label className="search-label" htmlFor="search">Город, адрес или код ПВЗ</label>
            <input
              id="search"
              className="search-input"
              type="search"
              value={text}
              onChange={(event) => updateText(event.target.value)}
              placeholder="Введите город, адрес или код"
            />

            <div className="results-list" aria-label="Результаты поиска">
              {results.map((point) => (
                <PointCard
                  key={point.code}
                  point={point}
                  selected={selectedCode === point.code}
                  onSelect={() => choosePoint(point.code)}
                />
              ))}

              {results.length === 0 && (
                <p className="empty-message">Пункты выдачи не найдены</p>
              )}
            </div>

            <div className="choice-area">
              {selectedPoint ? (
                <p className="chosen-text">
                  Выбран пункт: <b>{selectedPoint.code}</b> {selectedPoint.city}, {selectedPoint.address}
                </p>
              ) : (
                <p className="chosen-text">Пункт не выбран</p>
              )}

              <button
                className="confirm-button"
                type="button"
                disabled={!selectedPoint}
                onClick={confirmPoint}
              >
                Подтвердить выбор
              </button>
            </div>

            {donePoint && (
              <div className="confirmed-box" role="status">
                <b>Выбор подтверждён</b>
                <p>Код: {donePoint.code}</p>
                <p>Адрес: {donePoint.city}, {donePoint.address}</p>
              </div>
            )}

            <p className="checked-date">Дата проверки данных: {dateText}</p>
          </>
        )}
      </section>
    </main>
  );
}
