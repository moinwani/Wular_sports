# City and state for Indian PIN codes

The India checkout uses these files to fill in the city and state once a buyer
has typed a PIN code (`src/utils/pinLookup.ts`). There is one file per first two
digits, so a buyer downloads about 2 KB. Inside a file, each `"City|State"` lists
the last four digits of its PIN codes; `"|"` lists PIN codes the directory has
without a place.

Where a PIN code covers more than one district, the district with at least 60%
of its post offices is used, otherwise only the state is filled in. Buyers can
always change both.

## Source

An adapted copy of the All India Pincode Directory: only the PIN code, district
and state are kept, and well-known city names are used for the big cities.

> Department of Posts, Ministry of Communications, Government of India, 2020,
> All India Pincode Directory till last month, Open Government Data (OGD)
> Platform India, 03/10/2025,
> https://www.data.gov.in/resource/all-india-pincode-directory-till-last-month.
> Released under NDSAP and licensed under Government Open Data License – India:
> https://www.data.gov.in/Godl
