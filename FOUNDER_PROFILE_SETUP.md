# Founder Profile Setup (`Mohd Sarfraz Saifi`)

This guide explains exactly where to place your real founder photograph and social profile links so they appear live on `/about`.

---

## 1. Upload Your Real Founder Photograph

1. Prepare a clean portrait photograph (recommended square or `4:5`, `.jpg`, under `400 KB`).
2. Save it at the exact path below inside the repository:
   ```text
   public/images/founder/mohd-sarfraz-saifi.jpg
   ```
3. Until that file is placed, GrabDSA renders a clean **"MS"** initials badge placeholder without broken images.
4. Alt text configured in `src/config/founder.ts`:
   > `"Mohd Sarfraz Saifi, founder and creator of GrabDSA."`

---

## 2. Add Your Social Profile URLs

Open [`src/config/founder.ts`](src/config/founder.ts) and populate only genuine verified profile URLs:

```ts
  linkedinUrl: "https://www.linkedin.com/in/<your-handle>",
  instagramUrl: "https://www.instagram.com/<your-handle>",
  youtubeUrl: "https://www.youtube.com/@<your-handle>",
```

- Any link left `null` remains hidden cleanly on `/about` (zero empty `#` or broken icons).
- External links automatically include `target="_blank"` and `rel="noopener noreferrer"`.

---

## 3. Deploy & Verify

1. Commit your photo and updated `src/config/founder.ts` to `main`:
   ```bash
   git add public/images/founder/mohd-sarfraz-saifi.jpg src/config/founder.ts
   git commit -m "Add founder photo and social links"
   git push origin main
   ```
2. Wait for Vercel deployment to reach **Ready**, then visit `/about` on desktop and mobile to confirm your photo loads and each social icon opens the right profile.
