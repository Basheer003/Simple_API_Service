/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: 'var(--primary)',
                primaryHover: 'var(--primary-hover)',
                bgDark: 'var(--bg-dark)',
                bgCard: 'var(--bg-card)',
            }
        },
    },
    plugins: [],
}
