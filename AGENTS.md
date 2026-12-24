# Llucky: context for people and agents

Llucky (working name) turns second-hand clothes into streetwear, each piece one of a kind and marked with a four-leaf clover. Two co-founders run it.

- **Designer:** design, templates, buying base garments, making the clothes.
- **Marketer:** quality check, photos, listings, shipping, social media, customer messages.

**Read [docs/launch-plan.md](docs/launch-plan.md) first.** It covers Drop 01, prices, production steps, weekly tasks, social media, Shopify and Italian rules. Launch target: 17 March 2027.

## What is in this repo

| Path | What it is |
| --- | --- |
| `docs/launch-plan.md` | The plan |
| `docs/images/first-jeans.jpg` | The first finished piece, the model for Template 001 |
| `index.html`, `styles.css` | Website page and design |
| `data.js` | Website products, prices, boxes, promo codes and text |
| `app.js` | Website views, cart and demo checkout |
| `assets/` | Website placeholder images |

The website is plain HTML, CSS and JavaScript with no build step: open `index.html` in a browser. It is a demo. It takes no payments and sends no messages. The plan is to sell on Shopify and use this site as the design guide.

## Rules for agents

- The name is not cleared. Lucky Brand (US jeans) also uses a four-leaf clover. Don't treat the name or spelling as final, and don't rename the site until the founders decide.
- `data.js` still has old offers the plan advises against: Lucky Box, discounts up to 60%, 1-of-1 pieces in several sizes. Where the site and the plan disagree, follow the plan.
- Don't invent garment facts. Measurements, fibre content, condition and costs come from the founders.
- Don't use other brands' names or logos on products or in listings.
- Avoid "sustainable", "eco" and similar claims. Say "made from second-hand jeans".
- Costs, hours and targets in the plan are estimates until real numbers replace them. Legal and tax points need a professional's confirmation.
- Never commit passwords, API keys, customer data or signed contracts.
- Tick finished tasks (`- [x]`) in the plan, and update its "Last updated" date when you change it.
