import { FiAward, FiExternalLink } from 'react-icons/fi'
import type { Certificate } from '@/types/common'

/**
 * Certificates as cards that open in a new tab. Those with a preview image come first, as picture cards; those without
 * one follow as compact cards with an award icon. A list can hold either kind or both.
 */
export function CertificateGrid({ certificates }: { certificates: Certificate[] }) {
  const withImage = certificates.filter((certificate) => certificate.imageUrl)
  const withoutImage = certificates.filter((certificate) => !certificate.imageUrl)

  return (
    <div className="space-y-4">
      {withImage.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {withImage.map((certificate) => (
            <li key={certificate.id}>
              <a
                href={certificate.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:border-[#2b429c] hover:shadow-lg"
              >
                <span className="block overflow-hidden bg-surface p-3">
                  <img
                    src={certificate.imageUrl}
                    alt=""
                    loading="lazy"
                    className="aspect-4/3 w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </span>
                <div className="flex flex-1 flex-col p-4">
                  <Details certificate={certificate} />
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}

      {withoutImage.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {withoutImage.map((certificate) => (
            <li key={certificate.id}>
              <a
                href={certificate.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-white p-4 transition hover:border-[#2b429c] hover:shadow-lg"
              >
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#2b429c]/10 text-2xl text-[#2b429c] transition-colors group-hover:bg-[#2b429c] group-hover:text-white"
                >
                  <FiAward />
                </span>
                <div className="flex min-w-0 flex-1 flex-col self-stretch">
                  <Details certificate={certificate} />
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** The title, who issued the certificate and when, and the "View certificate" cue at the bottom. */
function Details({ certificate }: { certificate: Certificate }) {
  return (
    <>
      <h4 className="text-base transition-colors group-hover:text-[#2b429c]">{certificate.title}</h4>
      {(certificate.issuedBy || certificate.year) && (
        <p className="mt-1 text-sm">{[certificate.issuedBy, certificate.year].filter(Boolean).join(' · ')}</p>
      )}
      <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-[#2b429c]">
        View certificate
        <FiExternalLink aria-hidden />
      </span>
    </>
  )
}
