# Tank Days

Tatweer Hackathon Edition 2 · Environment · Team Bueno

A household water outage planner. Enter how many people live at home and the tank capacity to see how long accessible tank water could last. Then compare a lower-use plan and check sealed drinking-water stock separately.

## 1. Challenge and problem

Tank Days answers Tatweer’s prompt **“Make backup water available when normal supply is at risk.”** It helps a household spot a shortfall and decide what to set aside before an interruption.

The Environment Agency – Abu Dhabi says the reserve northwest of Liwa was designed to supply Abu Dhabi city for up to 90 days at its emergency delivery rate. An individual home’s accessible supply depends on its tank level, pumps and usage. We did not verify a documented local outage in the sources checked. The app models a hypothetical interruption and makes no claim of a relationship with or endorsement by the environment sponsor. [Tatweer brief](https://tatweerhackathon.com/hackathon) · [Liwa reserve](https://www.mediaoffice.abudhabi/en/environment/environment-agency-abu-dhabi-announces-2021-achievements-for-the-protection-of-groundwater/)

## 2. Who it is for

The intended users are Al Dhafra households preparing for a water interruption. Someone who knows the tank capacity can get a first estimate; someone who lives in a building with shared tanks may need to ask building management how much water their home could access. No Liwa household has adopted it yet.

## 3. Solution

1. Enter household size and tank capacity. The first estimate uses a full accessible tank and the Abu Dhabi villa design rate.
2. If you know more, change the fill, select the flat design rate or enter observed use. Choose which optional uses could wait.
3. Set the length of the interruption you want to plan for. Move the timeline to compare remaining tank water under both scenarios.
4. Enter sealed drinking-water stock. The planner shows whether it covers the target and how many more litres to set aside if it falls short. Copying the plan creates plain text locally.

The app calculates quantities. Follow local water advisories for safety and actual outages.

## 4. Impact and testable claims

- **C1:** A first-time user can enter two numbers and explain the initial tank-duration estimate within one minute. They should be able to identify at least one assumption that changes the result.
- **C2:** With a sample outage, the user can distinguish accessible tank water from sealed drinking water, identify the sealed-water shortfall, and name an action to take.
- **C3:** The user can pause one optional use and correctly explain how it changes the tank estimate and leaves the sealed supply unchanged.

These measure planning knowledge and task completion. A claim of harm reduced would need real outcomes, such as recorded preparation actions or measured avoidable shortage in a household. We have neither yet.

## 5. Feasibility

The prototype uses static files, works without a server and sends no household inputs anywhere. Its numbers come from entered amounts and clearly identified planning estimates. It assumes steady use and zero refills. A shared tank or a pump outage changes what an individual household can access. The planner does not check the cleanliness of stored water or report live outages.

## 6. Scalability

The core calculation can be adapted for another locality by updating its documented consumption starting points, reserve guidance and provider contact. The app collects no data, so it can be shared without accounts, database setup or a maintainer receiving households’ details.

## 7. Evidence

- The Abu Dhabi DoE design estimates used here are **225 L per person per day for a flat** and **350 L for a villa or shabiat**. They are design figures, not measurements for Liwa homes. The household size, tank capacity, sealed-water stock and optional uses loaded by default are sample inputs. [Water Supply Regulations guide, table 3-1](https://www.doe.gov.ae/-/media/Project/DOE/Department-Of-Energy/Media-Center-Publications/2024_1_4_Water-Supply-Guide_Final.pdf#page=28)
- The three-day emergency planning example rounds one US gallon per person per day up to **4 L**. CDC recommends additional water in hot weather and for some individuals. [CDC emergency supply guidance](https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html)
- The outage contact on the page is TAQA Distribution’s published water emergency number. [TAQA contacts](https://www.addc.ae/en-US/home/Pages/ContactUs.aspx)
- `test_water_plan.js` checks the arithmetic and edge cases. Real-person tests are **not run yet**. Their protocol and empty results table are in [EVIDENCE.md](EVIDENCE.md).

## 8. How to run and tools used

Open `index.html` in a browser or run the local commands below from this directory. No dependencies, account, API key or build step.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [http://127.0.0.1:8000](http://127.0.0.1:8000). For the arithmetic tests, run `node --test test_water_plan.js`. The page uses HTML, CSS and plain JavaScript written during the hackathon with Codex as a coding assistant. See [LICENSE](LICENSE) for the MIT license.
