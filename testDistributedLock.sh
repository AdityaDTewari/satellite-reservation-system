#!/bin/bash

# Make sure your services are running:
# Satellite Service: http://localhost:3000
# Ground Station Service: http://localhost:3001
# Reservation Service: http://localhost:3002

SAT_ID="replace-with-satellite-uuid"
GS_ID="replace-with-groundstation-uuid"
USER1="user1"
USER2="user2"

RES_START="2025-11-16T12:05:00Z"
RES_END="2025-11-16T12:20:00Z"

# Function to make reservation
make_reservation() {
  local user=$1
  curl -s -X POST http://localhost:3002/reservations \
    -H "Content-Type: application/json" \
    -d "{
      \"satelliteId\": \"$SAT_ID\",
      \"groundStationId\": \"$GS_ID\",
      \"userId\": \"$user\",
      \"reservedStart\": \"$RES_START\",
      \"reservedEnd\": \"$RES_END\"
    }"
  echo ""
}

# Run two reservations concurrently
echo "Starting concurrent reservation requests..."
USER1=ABC
USER2=XYZ
SAT_ID="a3493502-14f0-4577-9bae-c61a69c9742d"
GS_ID="2e308149-7f2b-4a13-a490-a444b0e50eb7"
RES_START="2025-11-16T12:05:00.000Z"
RES_END="2025-11-16T12:20:00.000Z"

make_reservation $USER1 &
make_reservation $USER2 &

# Wait for both to finish
wait
echo "Done."
