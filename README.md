# SUI Homework

This is a homework with three SUI modules:
- Faucet
- Guest book
- NFT minter

## Before start

**You need:**
- SUI CLI
- Enoki account

**What to do:**

- Make a copy of  ```{PROJECT_ROOT}/.env.example```, name it ```.env``` and place in the project root
- Copy you Enoki private key into related vairable in ```.env```. _Make sure you enabled sponsored transactions in testnet for your private Enoki API key_
- Make a copy of  ```{PROJECT_ROOT}/apps/app/src/constants.example.ts```, name it ```constants.ts``` and place in the same folder
- Go to ```{PROJECT_ROOT}/contracts```
- Publish modules using ```sui client publish``` in devnet and testnet
- Copy addresses of **package**, ```faucet::Storage```, ```guest_book::GuestBook``` and ```mint_nft::Registry``` into related variables in ```{PROJECT_ROOT}/apps/app/src/constants.ts```

## Project start

**1. Docker**

If you have Docker, just run ```docker compose up``` to build the apps.
Frontend will be available on http://localhost:4200

**2. Native (Node.js needed)**

**IMPORTANT: ```--legacy-peer-deps``` is required for installation**

- Run ```npm i --legacy-peer-deps```
- Run ```npx nx serve api``` to start API, it will be available on http://localhost:3000
- When API is up and running, run ```npx nx serve app``` to start frontend application, it will be available on http://localhost:4200
