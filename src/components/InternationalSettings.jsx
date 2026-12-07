import { useState } from "react";

const countries = [
{
code: "IN",
name: "India",
currency: "₹",
currencyCode: "INR",
taxName: "GST"
},
{
code: "US",
name: "United States",
currency: "$",
currencyCode: "USD",
taxName: "Sales Tax"
},
{
code: "UK",
name: "United Kingdom",
currency: "£",
currencyCode: "GBP",
taxName: "VAT"
},
{
code: "CA",
name: "Canada",
currency: "$",
currencyCode: "CAD",
taxName: "GST/HST"
},
{
code: "AU",
name: "Australia",
currency: "$",
currencyCode: "AUD",
taxName: "GST"
},
{
code: "NZ",
name: "New Zealand",
currency: "$",
currencyCode: "NZD",
taxName: "GST"
},
{
code: "SG",
name: "Singapore",
currency: "$",
currencyCode: "SGD",
taxName: "GST"
},
{
code: "AE",
name: "United Arab Emirates",
currency: "د.إ",
currencyCode: "AED",
taxName: "VAT"
}
];

function InternationalSettings({ onCountryChange }) {
const [selectedCountry, setSelectedCountry] = useState("IN");

const handleCountryChange = (event) => {
const countryCode = event.target.value;


setSelectedCountry(countryCode);

const country = countries.find(
  (item) => item.code === countryCode
);

if (onCountryChange && country) {
  onCountryChange(country);
}


};

const currentCountry = countries.find(
(country) => country.code === selectedCountry
);

return ( <div className="international-settings"> <div className="international-header"> <h3>Country / Region</h3>


    <p>
      Select your country to use the appropriate
      currency and tax terminology.
    </p>
  </div>

  <div className="country-control">
    <label htmlFor="country-select">
      Select Country
    </label>

    <select
      id="country-select"
      value={selectedCountry}
      onChange={handleCountryChange}
    >
      {countries.map((country) => (
        <option
          key={country.code}
          value={country.code}
        >
          {country.name}
        </option>
      ))}
    </select>
  </div>

  {currentCountry && (
    <div className="country-details">
      <div>
        <span>Currency</span>
        <strong>
          {currentCountry.currency}{" "}
          {currentCountry.currencyCode}
        </strong>
      </div>

      <div>
        <span>Tax System</span>
        <strong>{currentCountry.taxName}</strong>
      </div>
    </div>
  )}
</div>


);
}

export default InternationalSettings;
