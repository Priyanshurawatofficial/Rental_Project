import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "CampusNest | Student Room Rentals",
  description: "Find nearby room rentals around your college quickly."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container header-row">
            <div>
              <p className="logo-mark">CampusNest</p>
              <p className="logo-subtitle">Student Room Finder</p>
            </div>
            <nav className="nav-links">
              <Link href="/">Browse Rooms</Link>
              <Link href="/post-room">Post a Room</Link>
            </nav>
          </div>
        </header>
        <main className="container page-content">{children}</main>
      </body>
    </html>
  );
}
