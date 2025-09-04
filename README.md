# USPS Shipping Label Tool

A Next.js application for creating USPS shipping labels using the EasyPost API. Users can enter addresses and package details, view available rates, and generate shipping labels.

## Quick Start

### Environment Setup

Create `.env.local` with your EasyPost API key:

```
EASYPOST_API_KEY=your_test_key_here
```

### Install & Run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### Testing

```bash
# Run all tests
pnpm run test
```

## How It Works

The application follows a 3-step flow:

### Step 1: Addresses & Package (/)

- Enter "from" and "to" addresses (US only)
- Input package dimensions and weight
- Form validation with real-time error feedback
- Creates EasyPost shipment and fetches USPS rates

### Step 2: Select Rate (/rates)

- Displays available USPS shipping options
- Shows service type, cost, and estimated delivery time
- User selects preferred rate
- Creates shipping label via EasyPost

### Step 3: Print Label (/label)

- Displays shipping label (PDF or PNG)
- Print functionality with popup window
- Shows tracking number
- Download and print options

## Assumptions

- **US-only shipping**: All addresses must be within the United States
- **USPS only**: Only USPS rates are displayed (filters out other carriers)
- **Test environment**: Uses EasyPost test API keys and test addresses
- **Session storage**: Rates and shipment data stored in browser session
- **Basic error handling**: Network errors show user-friendly messages
- **Modern browsers**: Requires JavaScript and popup support for printing

## Architecture

- **Frontend**: Next.js 15 with App Router and Turbopack
- **React**: React 19.1.0 with modern concurrent features
- **UI**: Tailwind CSS 4 with shadcn/ui components
- **Validation**: Zod 4.1.5 schemas for type-safe form validation
- **API**: EasyPost REST API for shipping operations
- **State**: React state with sessionStorage persistence
- **Testing**: Vitest 3.2.4 + React Testing Library for integration tests

## What I'd Do Next

### Near-term improvements:

- **ZIP code address lookup**: Use postal code integration for address autocomplete
- **E2E testing**: Playwright tests for complete user workflows
- **Shipment history**: Store and display previous shipments
- **Rate comparison**: Show savings vs other services
- **Mobile optimization**: Better responsive design for phones

### Advanced features:

- **Webhook integration**: Real-time tracking updates
- **Label broker QR codes**: Easy mobile scanning for tracking
- **Batch shipping**: Multiple packages in one session
- **International shipping**: Support for customs forms and international rates
- **User accounts**: Save frequent addresses and preferences
