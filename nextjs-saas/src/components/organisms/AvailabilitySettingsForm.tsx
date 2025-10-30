"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/shadcn/card";
import { Button } from "@/components/atoms/shadcn/button";
import { Input } from "@/components/atoms/shadcn/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atoms/shadcn/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/atoms/shadcn/table";
import type { AvailabilitySlot } from "@/types/availability-slot";
import { apiClient } from "@/lib/api-client";

const WEEKDAY_OPTIONS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export function AvailabilitySettingsForm() {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load existing availability slots on component mount
  useEffect(() => {
    loadAvailabilitySlots();
  }, []);

  const loadAvailabilitySlots = async () => {
    try {
      const existingSlots = await apiClient.getMyAvailabilitySlots();
      setSlots(existingSlots.data || []);
    } catch (error) {
      console.error('Failed to load availability slots:', error);
      // Initialize with empty array if loading fails
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const addNewSlot = () => {
    const newSlot: AvailabilitySlot = {
      weekday: 1, // Default to Monday
      start_time: '09:00:00',
      end_time: '17:00:00',
      slot_minutes: 30,
    };
    setSlots([...slots, newSlot]);
  };

  const removeSlot = (index: number) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const updateSlot = (index: number, field: keyof AvailabilitySlot, value: string | number) => {
    setSlots(slots.map((slot, i) => 
      i === index ? { ...slot, [field]: value } : slot
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Convert time format for API - ensure proper time format
      const formattedSlots = slots.map(slot => ({
        weekday: slot.weekday,
        start_time: slot.start_time.length === 5 ? `${slot.start_time}:00` : slot.start_time,
        end_time: slot.end_time.length === 5 ? `${slot.end_time}:00` : slot.end_time,
        slot_minutes: slot.slot_minutes,
      }));
      
      console.log('Original slots:', slots);
      console.log('Formatted slots:', formattedSlots);
      console.log('JSON string:', JSON.stringify(formattedSlots));
      
      await apiClient.updateMyAvailabilitySlots(formattedSlots);
      alert('Availability slots saved successfully!');
    } catch (error) {
      console.error('Failed to save availability slots:', error);
      alert('Failed to save availability slots. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="p-8">
          <div className="text-center">Loading availability settings...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          📅 Availability Settings
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Day of Week</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>End Time</TableHead>
                <TableHead>Slot Duration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slots.map((slot, index) => (
                <TableRow key={`slot-${index}-${slot.weekday}`}>
                  <TableCell>
                    <Select
                      value={slot.weekday.toString()}
                      onValueChange={(value) => 
                        updateSlot(index, 'weekday', Number.parseInt(value, 10))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {WEEKDAY_OPTIONS.map((day) => (
                          <SelectItem key={day.value} value={day.value.toString()}>
                            {day.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="time"
                      value={slot.start_time.slice(0, 5)} // Remove seconds for display
                      onChange={(e) => updateSlot(index, 'start_time', e.target.value)}
                      className="w-full"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="time"
                      value={slot.end_time.slice(0, 5)} // Remove seconds for display
                      onChange={(e) => updateSlot(index, 'end_time', e.target.value)}
                      className="w-full"
                    />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">{slot.slot_minutes} min</span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeSlot(index)}
                      className="text-sm"
                    >
                      🗑️
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={5}>
                  <Button
                    variant="outline"
                    onClick={addNewSlot}
                    className="w-full"
                  >
                    ➕ Add Time Slot
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          
          <div className="flex justify-end">
            <Button 
              onClick={handleSave} 
              className="px-8"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}