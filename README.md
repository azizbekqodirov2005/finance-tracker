# Moliyaviy boshqaruv (Finance Tracker)

HTML, CSS va vanilla JavaScript yordamida qilingan oddiy shaxsiy moliya boshqaruv ilovasi. Foydalanuvchi kirim/chiqim tranzaksiyalarini kiritishi, umumiy balansni ko'rishi, ro'yxatni qidirish/filtrlashi va statistikasini doira diagrammada kuzatishi mumkin.

## Xususiyatlar

- **Umumiy balans** — kirim va chiqimlar asosida avtomatik hisoblanadi; ijobiy bo'lsa yashil, manfiy bo'lsa qizil rangda ko'rsatiladi.
- **Tranzaksiyalar ro'yxati** — jadval ko'rinishida, sahifalash (pagination) bilan.
- **Qo'shish formasi** — nomi, summasi, turkumi va turi (Kirim/Chiqim) kiritiladi.
- **Xatolarni tekshirish** — bo'sh yoki noto'g'ri (0 dan kichik/son bo'lmagan) qiymatlar kiritilsa, forma xatolik xabarini ko'rsatadi va saqlashga yo'l qo'ymaydi.
- **Filtr va qidiruv** — faqat kirim yoki faqat chiqimlarni ko'rish, nomi/turkumi bo'yicha qidirish.
- **Statistik doira diagramma** — kirim va chiqim nisbatini foizda ko'rsatadi (bonus talab).
- **Ma'lumotlar saqlanishi** — `localStorage` orqali, sahifani yangilaganda ma'lumotlar yo'qolmaydi.
- **To'liq responsiv** — mobil, planshet va desktop ekranlarga moslashgan.

## Fayl tuzilishi

```
finance-tracker/
├── index.html
├── styles/
│   ├── style.css
│   └── app.js
├── assets/
│   └── icons/
│       ├── logo.svg
│       ├── usd-icon.svg
│       ├── up-circle-icon.svg
│       ├── down-circle-icon.svg
│       ├── search-icon.svg
│       ├── chevron-left-icon.svg
│       └── chevron-right-icon.svg
└── README.md
```

## Ishga tushirish

Hech qanday build jarayoni yoki server kerak emas — shunchaki `index.html` faylini brauzerda oching.

GitHub'ga yuklash uchun:

```bash
cd finance-tracker
git init
git add .
git commit -m "Moliyaviy boshqaruv loyihasi"
git branch -M main
git remote add origin <repozitoriy-havolasi>
git push -u origin main
```

## Ishlatilgan texnologiyalar

- HTML5
- CSS3 (Flexbox, Grid, CSS o'zgaruvchilar)
- Vanilla JavaScript (DOM, localStorage, SVG orqali diagramma)
- Google Fonts — Poppins
