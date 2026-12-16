import type { OperatorProfile } from "../../shared/types";

const LAST_VERIFIED = "2026-05-01"; // Must be reviewed against official operator sources before release.

export function listOperatorProfiles(): OperatorProfile[] {
  return [
    {
      id: "mtn-gh",
      name: "MTN Ghana",
      country: "Ghana",
      mcc: "620",
      mnc: "01",
      presets: [
        {
          id: "mtn-gh-balance",
          label: "Check data balance (bundle)",
          code: "*138#",
          kind: "balance",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "Common MTN Ghana self-service code. Menu options may change; confirm on your SIM/device. Automatic parsing not implemented."
        },
        {
          id: "mtn-gh-airtime",
          label: "Check airtime balance",
          code: "*124#",
          kind: "airtime",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "Common MTN Ghana airtime balance code. Verify before relying on it."
        },
        {
          id: "mtn-gh-selfcare",
          label: "MTN self-service menu",
          code: "*170#",
          kind: "self-care",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "General self-service menu. Sub-menus vary."
        }
      ]
    },
    {
      id: "telecel-gh",
      name: "Telecel Ghana",
      country: "Ghana",
      mcc: "620",
      mnc: "03",
      presets: [
        {
          id: "telecel-gh-balance",
          label: "Check data balance",
          code: "*126#",
          kind: "balance",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "Common Telecel/Vodafone Ghana data balance code. Verify with operator; branding/menus may have changed."
        },
        {
          id: "telecel-gh-selfcare",
          label: "Telecel self-service menu",
          code: "*110#",
          kind: "self-care",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "General self-service menu. Verify before use."
        }
      ]
    },
    {
      id: "at-gh",
      name: "AT Ghana",
      country: "Ghana",
      mcc: "620",
      mnc: "07",
      presets: [
        {
          id: "at-gh-balance",
          label: "Check data/bundle balance",
          code: "*701#",
          kind: "balance",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "Common AT Ghana (formerly AirtelTigo) code. Verify with operator."
        },
        {
          id: "at-gh-selfcare",
          label: "AT self-service menu",
          code: "*100#",
          kind: "self-care",
          verified: false,
          lastVerifiedAt: LAST_VERIFIED,
          notes: "General self-service menu. Verify before use."
        }
      ]
    }
  ];
}

export function getOperatorById(id: string) {
  return listOperatorProfiles().find((o) => o.id === id) ?? null;
}
