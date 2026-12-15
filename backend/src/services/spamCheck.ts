// Reads a contact form message and lists what makes it look like spam (an empty list: it looks fine).

// A whole link, so "https://a.xyz" or "www.b.com" counts once.
const LINK = "https?:\\/\\/\\S+|www\\.\\S+|\\b[a-z0-9-]+\\.(com|net|org|ru|cn|xyz|top|info|biz|io|site|online|shop)\\b";
// Email addresses (abc@gmail.com) are not links.
const EMAIL = /\S+@\S+/g;
const countLinks = (text: string) => text.replace(EMAIL, " ").match(new RegExp(LINK, "gi"))?.length ?? 0;

// Whole words or phrases only, so "cryptography", "education loan" or "bet" in a sentence do not count.
const ADVERT_WORDS = [
  "casino",
  "betting",
  "bitcoin",
  "crypto trading",
  "forex",
  "viagra",
  "cialis",
  "porn",
  "escort",
  "backlinks",
  "seo services",
  "seo service",
  "guest post",
  "rank your website",
  "web design services",
  "website traffic",
  "digital marketing services",
  "buy followers",
];
const ADVERT = new RegExp(`\\b(${ADVERT_WORDS.join("|")})\\b`, "gi");

// Russian and Chinese/Japanese/Korean letters, favourites of spam bots. Tamil, Hindi and other Indian scripts are fine.
const FOREIGN_SCRIPT = /[Ѐ-ӿ぀-ヿ㐀-䶿一-鿿가-힯]/;

interface Content {
  name: string;
  subject: string;
  message: string;
}

export const spamReasons = ({ name, subject, message }: Content): string[] => {
  const reasons: string[] = [];
  const all = `${name} ${subject} ${message}`;

  const links = countLinks(message);
  if (links >= 2) reasons.push(`${links} links in the message`);
  if (countLinks(name) > 0) reasons.push("A link in the name");

  const adverts = [...new Set(all.match(ADVERT)?.map((word) => word.toLowerCase()))];
  if (adverts.length) reasons.push(`Advert words: ${adverts.join(", ")}`);

  if (FOREIGN_SCRIPT.test(all)) reasons.push("Written in Russian or Chinese/Japanese/Korean letters");

  return reasons;
};
