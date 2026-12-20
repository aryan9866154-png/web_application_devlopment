# Energy Saving Checklist

A lightweight, zero-dependency web application to calculate rough monthly electricity savings from switching off lights, fans, and standby chargers.

## Features

- **Categorized Checklist:** Track savings across **Lights**, **Fans**, and **Chargers & Standby** with realistic default wattages.
- **Currency & Tariff Controls:** Switch between `₹ INR`, `$ USD`, `€ EUR`, and `£ GBP`, customize electricity rate per kWh, billing days/month, and grid CO₂ factor.
- **Household Presets:** One-click presets for `Hostel / Room`, `1BHK / Studio`, and `2–3BHK Family`.
- **Interactive Item Editing:** Toggle items, adjust quantities, drag daily hours-saved sliders, click any wattage badge to edit watts inline, filter by category, and add or remove custom appliances.
- **Live Savings Dashboard:** Monthly & projected annual savings, checklist capture progress, `kWh/mo` saved, estimated CO₂ avoided, top quick-win callout, category donut chart, and 12-month cumulative bar chart.
- **Export & Persistence:** Copy a text summary, print a clean checklist, and automatically save changes in `localStorage`.

## Calculation Formula

```text
Monthly kWh     = (Watts × Qty × Hours/day × Days/month) ÷ 1,000
Monthly Savings = Monthly kWh × Electricity Rate per kWh
```

## Run Locally

No build step or installation is required — simply open `index.html` in any modern web browser.
