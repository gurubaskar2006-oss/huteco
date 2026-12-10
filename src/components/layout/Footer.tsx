import Link from "next/link";
import { COMPANY_INFO } from "@/config/company";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#101110] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-lg font-semibold tracking-[0.22em]">
              {COMPANY_INFO.brandName}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#8A8D88]">
              {COMPANY_INFO.legalName}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#8A8D88]">
              {COMPANY_INFO.industry}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DCE5D9]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#8A8D88]">
              <li>
                <Link href="/#home" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#about" className="transition-colors hover:text-white">
                  About HUTECO
                </Link>
              </li>
              <li>
                <Link href="/#services" className="transition-colors hover:text-white">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/#projects" className="transition-colors hover:text-white">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/estimator" className="transition-colors hover:text-white">
                  Building Cost Estimator
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DCE5D9]">
              Registered Office
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#8A8D88]">
              {COMPANY_INFO.address.line1}
              <br />
              {COMPANY_INFO.address.line2}
              <br />
              {COMPANY_INFO.address.city}, {COMPANY_INFO.address.state} –{" "}
              {COMPANY_INFO.address.postalCode}, {COMPANY_INFO.address.country}
            </p>
            <div className="mt-4 space-y-1.5 text-sm">
              {COMPANY_INFO.phones.map((phone) => (
                <p key={phone.raw}>
                  <a
                    href={`tel:+91${phone.raw}`}
                    className="text-white/90 transition-colors hover:text-[#DCE5D9]"
                  >
                    {phone.display}
                  </a>
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-8 text-xs text-[#8A8D88]">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
