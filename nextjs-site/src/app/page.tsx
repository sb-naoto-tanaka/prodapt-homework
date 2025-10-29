"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAvailableSlots, createAppointment } from "@/lib/booking-api";
import type { AvailableSlot, AppointmentRequest } from "@/types/booking";

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

function formatSlot(slot: AvailableSlot) {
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
  const defaultEnd = useMemo(() => addDays(today, 7), [today]);

  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(defaultEnd);

  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [booking, setBooking] = useState(false);
  const [success, setSuccess] = useState(false);

  // Load slots (mock or API)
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

  // Filter slots within date range
  const filteredByRange = useMemo(() => {
    const s = new Date(startDate + "T00:00:00");
    const e = new Date(endDate + "T23:59:59");
    return availableSlots.filter((slot) => {
      const dt = new Date(slot.datetime);
      return dt >= s && dt <= e;
    });
  }, [availableSlots, startDate, endDate]);

  // Group by date
  const grouped = useMemo(() => {
    const map = new Map<string, AvailableSlot[]>();
    for (const slot of filteredByRange) {
      const day = slot.date;
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(slot);
    }
    // Sort slots per day
    for (const [k, arr] of map.entries()) {
      arr.sort((a, b) => a.datetime.localeCompare(b.datetime));
      map.set(k, arr);
    }
    return map;
  }, [filteredByRange]);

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
    setSuccess(false);
    setError(null);
    // scroll to form (optional)
    const el = document.getElementById("booking-form");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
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
      
      console.log('Selected slot datetime:', starts_at);
      console.log('Starts date object:', startsDate);
      console.log('Ends date object:', endsDate);
      console.log('Starts ISO:', startsDate.toISOString());
      console.log('Ends ISO:', endsDate.toISOString());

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
      setSuccess(true);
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

  if (success && selectedSlot) {
    return (
      <div className="container mx-auto py-16 px-4">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-center text-green-600">✅ 予約が確定しました</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p>予約は正常に完了しました。</p>
              <div className="bg-green-50 p-4 rounded-lg">
                <p><strong>日時:</strong> {formatSlot(selectedSlot)}</p>
                <p><strong>氏名:</strong> {patientName}</p>
                <p><strong>メール:</strong> {patientEmail}</p>
              </div>
              <Button onClick={() => { setSuccess(false); setSelectedSlot(null); load(startDate, endDate); }} variant="outline">
                別の予約をする
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">📅 予約（期間指定）</CardTitle>
            <p className="text-center text-gray-600">期間を指定して医師の空き時間を日別に確認し、30分枠を選択して予約します。</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Date range */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <Label htmlFor="start">開始日</Label>
                <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="end">終了日</Label>
                <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div>
                <Button onClick={handleSearch} className="w-full">検索</Button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>
            )}

            {/* Slots table */}
            <div>
              <h3 className="font-medium mb-2">空き枠一覧</h3>
              {loading ? (
                <div className="py-6 text-center text-gray-500">読み込み中...</div>
              ) : (
                <div className="space-y-4">
                  {Array.from(grouped.keys()).length === 0 ? (
                    <div className="text-sm text-gray-600">指定期間内に空き枠が見つかりません。</div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Array.from(grouped.entries()).map(([day, slots]) => (
                        <div key={day} className="bg-gray-50 p-3 rounded">
                          <div className="font-medium mb-2">{new Date(day + "T00:00:00").toLocaleDateString()}</div>
                          <div className="flex flex-wrap gap-2">
                            {slots.map((s) => (
                              <button
                                key={s.datetime}
                                className={`px-3 py-1 rounded border text-sm ${selectedSlot?.datetime === s.datetime ? 'bg-blue-600 text-white border-blue-700' : 'bg-white text-gray-800'}`}
                                onClick={() => handleSelectSlot(s)}
                              >
                                {s.time}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Booking form */}
            <div id="booking-form" className="bg-white p-4 rounded border">
              <h4 className="font-medium mb-3">予約情報</h4>
              <div className="space-y-3">
                <div>
                  <Label>選択中スロット</Label>
                  <div className="mt-1 text-sm text-gray-700">{selectedSlot ? formatSlot(selectedSlot) : 'スロットを選択してください'}</div>
                </div>

                <div>
                  <Label htmlFor="name">氏名 *</Label>
                  <Input id="name" type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                </div>

                <div>
                  <Label htmlFor="email">メールアドレス *</Label>
                  <Input id="email" type="email" value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} />
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleConfirm} disabled={booking || !selectedSlot || !patientName || !patientEmail}>
                    {booking ? '予約中...' : '予約を確定する'}
                  </Button>
                  <Button variant="outline" onClick={() => { setSelectedSlot(null); setPatientName(''); setPatientEmail(''); setError(null); }}>
                    キャンセル
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
 
