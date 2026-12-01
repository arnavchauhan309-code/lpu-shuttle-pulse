# LPU ShuttlePulse (INT335 Design Thinking — Project P05)

**Project Title:** Waiting for the Shuttle — Intra-Campus and Last-Mile Transport  
**Course:** INT335 Design Thinking (Lovely Professional University)  
**Selected Concept (CP4 Winner — Score: 4.70 / 5.00):** Stop-Side *"Walk vs. Wait"* + Last-Shuttle Timestamp Board paired with One-Tap Stop QR Crowd Check-In.

---

## Official LPU Campus Stops & Corridors Integrated
Based on LPU's official campus shuttle network (including **LPU Route III: Main Gate 1A to Hostels via Baldev Raj Mittal Unipolis**) and primary student field research:
1. **Main Gate (Gate 1A) & Auto Stand** — NH-44 entry & last-mile Phagwara/Jalandhar e-rickshaw/bus connection
2. **Block 30 (Division of Admissions)** — Front administrative zone
3. **Baldev Raj Mittal Unipolis** — Central arena & festival/Navratri pickup hub
4. **Girls Hostel 1 & 2** and **Girls Hostel 3, 4, 5 & 6**
5. **Block 14 / Uni-Hospital** — Central campus & food court hub
6. **Block 33–34 (CSE & Tech Hub)** — Academic core
7. **Boys Hostel 1, 2, 3 & 4** and **Boys Hostel 5–8 & Apartments**
8. **Block 55–58 (Far End Blocks)** — South academic end

---

## Built-In 1-Click Testing Routes (For CP5/CP6 User Testing & Viva)
- **Test 1 (Distant Block Rush):** `Main Gate (Gate 1A) → Block 55–58 (Far End)` under 8:50 AM class-change rush.
- **Test 2 (Hostel Morning Peak):** `Boys Hostel 5–8 & Apartments → Block 33–34 (CSE)` when shuttles fill at origin.
- **Test 3 (Festival / Event Surge):** `Baldev Raj Mittal Unipolis → Block 55–58` during Navratri/event crowding (`Student S1` scenario).
- **Test 4 (Last-Mile Gate Exit):** `Girls Hostel 1 & 2 → Main Gate (Gate 1A)` during normal class hours.

---

## Push to GitHub & Deploy

```bash
git init
git add .
git commit -m "Update LPU ShuttlePulse with official LPU campus routes and testing presets"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/lpu-shuttle-pulse-p05.git
git push -u origin main
```

Deploy via **GitHub Pages** (`Settings → Pages → Branch: main / root`) or **Vercel** (import repository and click **Deploy**).
