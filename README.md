# Mazba Uddin Saif - Personal Portfolio Website

A modern, responsive personal portfolio website showcasing my skills, experience, education, and achievements.

## About Me

I'm an enthusiastic and detail-oriented Computer Science student at North South University, currently working as a Junior Software Developer at Phoenix Education. I have a strong academic background with multiple achievements in national Olympiads including Math, Economics, and Physics.

## Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Modern UI/UX**: Clean and professional design with smooth animations
- **Multiple Sections**:
  - About Me
  - Resume (Education & Experience)
  - Skills
  - Portfolio
  - Blog
  - Contact Form

## Technologies Used

- HTML5
- CSS3
- JavaScript (Vanilla)
- Ionicons for icons
- Google Fonts (Poppins)

## Static build and backend URL

Every page is rendered to static HTML during `next build`. Content comes from the backend
(`Personal-Backend`) once, at build time, so visitors never wait on it.

- `BACKEND_API_URL`: backend base URL used at build time (and by the `/api/contact` route).
  Falls back to `NEXT_PUBLIC_API_URL`, then `http://localhost:5000`.
- `NEXT_PUBLIC_API_URL`: the same URL, used by the browser only for fire-and-forget analytics.
- Set both in Vercel (Production and Preview). The build retries for about 90 seconds while the
  backend wakes up, then fails. A failed build leaves the previous deploy live.
- Publishing a post or editing content in the panel needs a redeploy to show on the site.
- `POST /api/contact` is the only dynamic route; it validates the form and forwards it to the backend.

## Contact

- **Email**: mazbauddinsaif@gmail.com
- **Phone**: +880 1319 040953
- **LinkedIn**: [linkedin.com/in/mazbauddinsaif](https://www.linkedin.com/in/mazbauddinsaif/)
- **Location**: Dhaka, Bangladesh

## Education

- **B.Sc. in Computer Science & Engineering** - North South University (2025 - Present)
- **Higher Secondary Certificate (HSC)** - Dhaka Residential Model College (2024)
- **Secondary School Certificate (SSC)** - Cox's Bazar Govt. Boys' High School (2022)

## Achievements

- Dhaka Regional Runner-up — Bangladesh Math Olympiad 2025
- Regional Winner — Bangladesh Economics Olympiad 2023
- Regional Winner — Bangladesh Math Olympiad 2022
- Regional Winner — Bangladesh Physics Olympiad 2020
- District Champion in Chess — National Education Week 2021
- 40+ additional certifications across academic, technical, and cultural fields

## License

This project is open source and available under the [MIT License](LICENSE).

---

**© 2026 Mazba Uddin Saif. All rights reserved.**
