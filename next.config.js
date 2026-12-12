/** @type {import('next').NextConfig} */
module.exports = {
  // Short addresses for printed material. learnzega.com/go (on the flyer) lands on the home page
  // with ?ref=flyer, so a purchase that started from a flyer shows as "flyer" in Stripe.
  async redirects() {
    return [{ source: "/go", destination: "/?ref=flyer", permanent: false }];
  },
};
