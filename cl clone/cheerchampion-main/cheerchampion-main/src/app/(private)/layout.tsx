"use client";
// import { UserProvider } from "../context/UserContext";
// import AdminNavbar from "../components/Navbar/AdminNavbar";
// import { InstantDBProvider } from "../context/InstantProvider";
import PrivateNavbar from "../components/Navbar/PrivateNavbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* <UserProvider> */}
        {/* <AdminNavbar />
            <HeaderStats /> */}
        <PrivateNavbar />
        <main>{children}</main>
        {/* <FooterAdmin /> */}
      {/* </UserProvider> */}
    </>
  );
}
