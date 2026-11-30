# Сторонние компоненты

- Vosk Browser 0.0.8 — Ciaran O’Reilly, Apache-2.0; содержит сборку Vosk и зависимости с собственными уведомлениями в vosk.js. https://www.npmjs.com/package/vosk-browser
- Vosk и модель vosk-model-small-ru-0.22 — Alpha Cephei, Apache-2.0. Полный текст: vendor/VOSK-COPYING.txt, docs/VOSK-LICENSE.txt. Модель: https://alphacephei.com/vosk/models
- Open-Meteo: https://open-meteo.com/ ; геокодирование: https://open-meteo.com/en/docs/geocoding-api ; данные GeoNames. Погода загружается из сети, не входит в MIT-лицензию кода.
- Курс валют: https://www.cbr-xml-daily.ru/ ; источник — Банк России. Данные не входят в MIT-лицензию кода.

Minip — отдельное приложение с собственной лицензией, не распространяется в этом репозитории. Скриншоты, данные телефона, профили управления устройством и ключи не включены.

Поставляемая копия vosk.js содержит локальное исправление проверок границ выходного буфера UUID (GHSA-w5hq-g745-h8pq). Номер upstream-пакета Vosk Browser остаётся 0.0.8; это не заявление об обновлении всего WASM. Исправление находится в vendor/vosk/package/dist/vosk.js, проверяется src/security.test.cjs.
