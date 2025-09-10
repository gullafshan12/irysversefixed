# IrysVerse - Decentralized Social Platform

## Overview

IrysVerse is a decentralized social media platform built on the Irys datachain technology. The application combines modern web technologies with blockchain capabilities to provide a high-performance social experience with 100k TPS throughput and low-cost permanent data storage. Users can connect their wallets (MetaMask, Phantom), create posts that are stored on the Irys datachain, interact with AI assistance, and engage in typical social media activities like following, liking, and sharing content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for bundling and development
- **UI Library**: Shadcn/UI components built on Radix UI primitives with Tailwind CSS
- **State Management**: Zustand store for global application state (wallet, user profile, theme, navigation)
- **Data Fetching**: TanStack Query for server state management and caching
- **Routing**: Custom page-based routing using Zustand state instead of traditional React Router

### Backend Architecture
- **Server**: Express.js with TypeScript running on Node.js
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development
- **API Structure**: RESTful endpoints for user management, posts, social interactions, and AI chat

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM migrations
- **Schema**: Relational design with tables for users, posts, follows, post interactions, and chat messages
- **Blockchain Storage**: Irys datachain integration for permanent content storage with transaction IDs

### Authentication and Authorization
- **Wallet-based Authentication**: No traditional auth system - users authenticate via wallet connections
- **Multi-chain Support**: Ethereum (MetaMask) and Solana (Phantom) wallet integration
- **Session Management**: Connect-pg-simple for PostgreSQL-backed sessions

### External Service Integrations
- **AI Services**: OpenAI GPT-5 integration for chat functionality and content moderation
- **Blockchain Networks**: Ethereum and Solana for wallet connectivity
- **Irys Datachain**: Permanent data storage with cost estimation and upload capabilities

### Development Tools
- **Build System**: Vite with React plugin and runtime error overlay
- **Database**: Drizzle Kit for migrations and schema management
- **Development Server**: Express with Vite middleware in development mode
- **Styling**: Tailwind CSS with CSS custom properties for theming (dark/light mode)

The architecture emphasizes type safety throughout the stack with shared TypeScript schemas, implements a modern component-based UI with accessibility features, and integrates blockchain technology for decentralized data storage while maintaining familiar social media user experience patterns.