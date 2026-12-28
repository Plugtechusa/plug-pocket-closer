# Build context must be the repository root.
FROM node:22-bookworm-slim
WORKDIR /app
COPY server/performance/package*.json ./server/performance/
RUN cd server/performance && npm ci --omit=dev
COPY src/data ./src/data
COPY src/performance/domain.js src/performance/learning.js src/performance/prospecting.js src/performance/dailyCoach.js ./src/performance/
COPY server/checkout.mjs server/dealership_entitlements.sql ./server/
COPY server/commercial ./server/commercial/
COPY server/performance/*.mjs server/performance/*.sql ./server/performance/
RUN cd server/performance && npm run catalog
USER node
WORKDIR /app/server/performance
ENV NODE_ENV=production PORT=8787
EXPOSE 8787
CMD ["node","index.mjs"]
