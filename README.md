# Content Partners

The website of Ani and Megi, who film and edit short videos for businesses, with a private studio for planning shoots and choosing what the site shows.
Next.js 16, React 19, TypeScript, CSS Modules, Lenis, Supabase.

## See it on your computer

```bash
npm install
npm run dev
```

The site opens at http://localhost:3000 and the studio at http://localhost:3000/studio.

## Put it online with Vercel

```bash
npx vercel
npx vercel --prod
```

Log in when asked and accept the suggested answers. No settings are needed. The second command prints the public address.
### With GitHub, so every change goes online by itself
Create an empty private repository on github.com (no README, no .gitignore), then in the terminal, inside this folder:
```
git init
git config user.name "YOUR NAME"
git config user.email "THE EMAIL OF YOUR GITHUB ACCOUNT"
git add .
git commit -m "Content Partners website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/content-partners.git
git push -u origin main
npx vercel
npx vercel git connect
npx vercel --prod
```
After that, every change goes online with:
```
git add .
git commit -m "What changed"
git push
```

## Connect the studio, so that both of them can use it

Until this is done, the studio works, but it saves only in the browser you are using.

1. Create a project at supabase.com. Open SQL Editor, paste `supabase/schema.sql`, press Run.
2. Authentication, Users, Add user: one for Ani, one for Megi. In Authentication settings, turn off new sign-ups.
3. Put their two emails into `supabase/make-owner.sql`, paste it into SQL Editor, press Run. The answer should be 2.
4. In Vercel: Settings, Environment Variables. Add the two names from `.env.example` with the values from Supabase, Project Settings, API keys. Then redeploy.

Use only the **publishable** key. The secret key must never be in this project or in a screenshot.

## Using the studio

- **Projects** has a list of business types. For each one choose which work plays in the phone, change the order, or switch the type off. "Add video or photos" puts new work on the site right away.
- A type without its own work shows an idea with stock photos, marked "How we would film it". It disappears when real work is added or the type is switched off.
- Vertical MP4 files up to 50 MB work best. If an iPhone video does not play on the site, export it as MP4 (H.264).
- For a before and after, upload the untouched frame too and press "This is the raw frame".
- **Site** changes the name, the Instagram and TikTok links and the four lines of the story.

## Good to know

- Visitors can write only through Instagram and TikTok. The site has no form and stores nothing about them.
- Sound is silent until the visitor switches it on.
- `CLAUDE.md` explains the whole project, for anyone who continues the work. `source/` holds the photos and scripts behind the pictures. Neither is sent to Vercel.
