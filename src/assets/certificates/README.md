# Certificate assets

The supplied certificate images live in this folder and are imported by `src/data/certificates.js`. Add new JPG, PNG, or PDF files here, import each one in that data file, and add a record with its title, category, image/file, issuer, and issue date. Leave `issuer` or `date` as an empty string until verified information is available.

Example:

```js
import javaCertificate from "../assets/certificates/java-certificate.png";

{
  title: "Certificate title",
  issuer: "",
  date: "",
  category: "Technical Certifications",
  image: javaCertificate,
  credentialUrl: "https://example.com/verify",
}
```
