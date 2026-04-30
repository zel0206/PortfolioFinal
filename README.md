# Celso Arcel Baticados III Portfolio

Production-ready personal portfolio built with decoupled HTML, CSS, JavaScript, and a Cloudflare Pages Function contact endpoint.

## Project Structure

- `index.html` - portfolio content and semantic page structure
- `styles.css` - responsive layout and visual design
- `script.js` - navigation, project filters, and contact form submission
- `functions/api/contact.js` - Cloudflare Pages Function for the contact form
- `schema.sql` - D1 table schema for storing contact submissions
- `image.jpg` - profile image used in the hero section

## Cloudflare Pages Settings

Use GitHub integration so every push to `main` automatically deploys the site.

- Framework preset: `None` or `Static HTML`
- Production branch: `main`
- Build command: `exit 0`
- Build output directory: `.`

## Contact Form Backend

Create a Cloudflare D1 database, run `schema.sql`, then bind it to this Pages project.

- Binding name: `CONTACT_DB`
- Table: `contact_messages`

Once the binding is configured, the form posts to `/api/contact` and stores validated submissions in D1.

## Final Deliverables

- Live URL: `https://your-project.pages.dev`
- GitHub repository: `https://github.com/your-username/your-repo`
- LinkedIn profile: `https://www.linkedin.com/in/your-linkedin/`
- Lighthouse screenshot: Performance 90+, Accessibility 90+
