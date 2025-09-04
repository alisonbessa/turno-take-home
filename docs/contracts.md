# BFF API Contracts — USPS Shipping Label App

The application exposes a thin **Backend-for-Frontend (BFF)** layer.  
This hides the EasyPost API key, normalizes data, and limits the scope to USPS.

---

## `POST /api/create-shipment`

**Description**

- Validates and normalizes US addresses (via EasyPost "Create & Verify").
- Creates an EasyPost Shipment using the provided from/to/parcel.
- Returns only **USPS rates** with normalized data.

**Request (JSON)**

```json
{
  "from": {
    "name": "Alice Sender",
    "street1": "417 MONTGOMERY ST",
    "city": "SAN FRANCISCO",
    "state": "CA",
    "zip": "94104",
    "phone": "5551234567"
  },
  "to": {
    "name": "Bob Receiver",
    "street1": "1 E MAIN ST",
    "city": "MADISON",
    "state": "WI",
    "zip": "53703"
  },
  "parcel": {
    "weightOz": 15.9,
    "lengthIn": 12,
    "widthIn": 8,
    "heightIn": 4
  }
}
```

**Response — 200**

```json
{
  "shipmentId": "shp_123",
  "from": {
    "name": "ALICE SENDER",
    "street1": "417 MONTGOMERY ST",
    "city": "SAN FRANCISCO",
    "state": "CA",
    "zip": "94104"
  },
  "to": {
    "name": "BOB RECEIVER",
    "street1": "1 E MAIN ST",
    "city": "MADISON",
    "state": "WI",
    "zip": "53703"
  },
  "rates": [
    {
      "id": "rate_123",
      "carrier": "USPS",
      "service": "GroundAdvantage",
      "amount": 7.85,
      "currency": "USD",
      "deliveryDays": 3,
      "estDeliveryDate": "2025-09-08"
    },
    {
      "id": "rate_456",
      "carrier": "USPS",
      "service": "Priority",
      "amount": 10.75,
      "currency": "USD",
      "deliveryDays": 2,
      "estDeliveryDate": "2025-09-07"
    }
  ]
}
```

**Error Responses**

- `400 Bad Request`
  ```json
  { "error": "ValidationError", "message": "Invalid ZIP format" }
  ```
- `422 Unprocessable Entity`
  ```json
  {
    "error": "AddressUndeliverable",
    "message": "Destination address not deliverable"
  }
  ```
- `502 Bad Gateway`
  ```json
  { "error": "UpstreamError", "message": "EasyPost error: <details>" }
  ```

---

## `POST /api/buy-label`

**Description**  
Purchases a USPS rate for a shipment and returns the label URL.

**Request (JSON)**

```json
{
  "shipmentId": "shp_123",
  "rateId": "rate_456",
  "labelFormat": "PDF"
}
```

**Response — 200**

```json
{
  "shipmentId": "shp_123",
  "rateId": "rate_456",
  "trackingCode": "9400...US",
  "labelUrl": "https://easypost-files.s3.amazonaws.com/files/postage_label/label.pdf",
  "labelFormat": "PDF"
}
```

**Error Responses**

- `400 Bad Request`
  ```json
  { "error": "ValidationError", "message": "labelFormat must be PDF or PNG" }
  ```
- `409 Conflict`
  ```json
  {
    "error": "AlreadyPurchased",
    "message": "Shipment already has a purchased postage_label"
  }
  ```
- `502 Bad Gateway`
  ```json
  { "error": "UpstreamError", "message": "EasyPost error: <details>" }
  ```
