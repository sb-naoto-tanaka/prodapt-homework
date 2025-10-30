"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAvailableSlots, createAppointment } from "@/lib/api";
import type { AvailableSlot, AppointmentRequest } from "@/types/availability";

const isoDate = (d: Date) => {
  return d.toISOString().slice(0, 10);
}

const addDays = (dateStr: string, days: number) => {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

const formatSlot = (slot: AvailableSlot) => {
  const d = new Date(slot.datetime);
  if (Number.isNaN(d.getTime())) return `${slot.date} ${slot.time}`;
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function BookingPage() {
  const today = useMemo(() => isoDate(new Date()), []);
  const defaultEnd = useMemo(() => addDays(today, 3), [today]);

  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(defaultEnd);

  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [booking, setBooking] = useState(false);

  // Load slots (API)
  const load = async (fromDate?: string, toDate?: string) => {
    setLoading(true);
    setError(null);
    try {
      const slots = await getAvailableSlots(1, fromDate, toDate);
      setAvailableSlots(slots || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load available slots.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(startDate, endDate);
  }, [startDate, endDate]);

  const handleSearch = async () => {
    // Basic validation
    if (!startDate || !endDate) {
      setError("Please set both start and end dates.");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError("Start date must be before or equal to end date.");
      return;
    }
    // max 30 days
    const diff = (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24);
    if (diff > 30) {
      setError("Please select a range of 30 days or fewer.");
      return;
    }
    setError(null);
    // Call API with actual date parameters
    await load(startDate, endDate);
  };

  const handleSelectSlot = (slot: AvailableSlot) => {
    setSelectedSlot(slot);
    setPatientName("");
    setPatientEmail("");
    setError(null);
  };

  const handleConfirm = async () => {
    if (!selectedSlot) {
      setError("Please select a time slot first.");
      return;
    }
    if (!patientName.trim() || !patientEmail.trim()) {
      setError("Please enter name and email.");
      return;
    }

    setBooking(true);
    setError(null);

    try {
      // Ensure we're working with JST timezone
      const starts_at = selectedSlot.datetime;
      const startsDate = new Date(starts_at);
      const endsDate = new Date(startsDate.getTime() + 30 * 60 * 1000); // Add 30 minutes

      const appointment: AppointmentRequest = {
        doctor_id: 1, // Default to doctor ID 1
        starts_at: startsDate.toISOString(),
        ends_at: endsDate.toISOString(),
        patient_name: patientName,
        patient_email: patientEmail,
      };

      await createAppointment(appointment);

      // optimistic: remove slot locally
      setAvailableSlots((prev) => prev.filter((s) => s.datetime !== selectedSlot.datetime));

      // シンプルなalertに変更
      window.alert("Appointment booked successfully!");
      
      // フォームをリセット
      setSelectedSlot(null);
      setPatientName("");
      setPatientEmail("");

    } catch (err: unknown) {
      console.error(err);
        // If backend returns 409 conflict, show specific message and refresh
        if (err instanceof Error && /status:\s*409/i.test(err.message)) {
          setError("Selected slot was just taken. Refreshing slots...");
          await load(startDate, endDate);
        } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to create appointment.");
      }
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">📅 Appointment</CardTitle>
            <p className="text-center text-gray-600">Select a date range to check the doctor's available slots and book a 30-minute appointment.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Date range */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <Label htmlFor="start">Start Date</Label>
                <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="end">End Date</Label>
                <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div>
                <Button onClick={handleSearch} className="w-full">Search</Button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>
            )}

            {/* Slots table */}
            <div>
              <h3 className="font-medium mb-3">Available Slots</h3>
              {loading ? (
                <div className="py-6 text-center text-gray-500">Loading...</div>
              ) : availableSlots.length === 0 ? (
                <div className="text-sm text-gray-600 text-center py-6">No available slots found for the selected period.</div>
              ) : (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead className="text-center">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {availableSlots.map((slot) => (
                        <TableRow 
                          key={slot.datetime}
                          className={selectedSlot?.datetime === slot.datetime ? "bg-blue-50" : ""}
                        >
                          <TableCell>{slot.date}</TableCell>
                          <TableCell>{slot.time}</TableCell>
                          <TableCell className="text-center">
                            <Button
                              size="sm"
                              variant={selectedSlot?.datetime === slot.datetime ? "default" : "outline"}
                              onClick={() => handleSelectSlot(slot)}
                            >
                              {selectedSlot?.datetime === slot.datetime ? "Selected" : "Select"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>

            {/* Booking form */}
            {selectedSlot && (
            <div id="booking-form" className="bg-white p-4 rounded border">
              <h4 className="font-medium mb-3">Booking Information</h4>
              <div className="space-y-3">
                <div>
                  <Label>Selected Slot</Label>
                  <div className="mt-1 text-sm text-gray-700">{selectedSlot ? formatSlot(selectedSlot) : 'Please select a slot'}</div>
                </div>

                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} />
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleConfirm} disabled={booking || !selectedSlot || !patientName || !patientEmail}>
                    {booking ? 'Booking...' : 'Confirm Booking'}
                  </Button>
                  <Button variant="outline" onClick={() => { setSelectedSlot(null); setPatientName(''); setPatientEmail(''); setError(null); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
 
