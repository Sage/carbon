import React, { useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import Button from "../../src/components/button/__next__";
import DateInput, { DateChangeEvent } from "../../src/components/date";
import Link from "../../src/components/link";
import Message from "../../src/components/message";
import { Select, Option } from "../../src/components/select";
import { Tile } from "../../src/components/tile";
import {
  ComponentCard,
  ComponentPreview,
  MeetingForm,
  PreviewActions,
} from "./welcome.style";

const meetingTypes = ["Project catch-up", "Design review", "Planning session"];

const MeetingPreview = () => {
  const [meetingType, setMeetingType] = useState(meetingTypes[0]);
  const [date, setDate] = useState<DateChangeEvent["target"]["value"]>({
    formattedValue: "",
    rawValue: null,
  });
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const dateRef = useRef<HTMLInputElement>(null);

  const previewMeeting = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!date.rawValue) {
      setError("Choose a valid meeting date.");
      dateRef.current?.focus();
      return;
    }
    setError("");
    setPreview(
      `${meetingType} on ${format(parseISO(date.rawValue), "d MMMM yyyy")}.`,
    );
  };

  return (
    <ComponentCard aria-labelledby="welcome-meeting-heading">
      <h3 id="welcome-meeting-heading">From input to action.</h3>
      <p>
        Pick a date, choose the occasion, and preview the details. A little
        planning, brought together with Carbon.
      </p>
      <ComponentPreview>
        <Tile p={3}>
          <MeetingForm onSubmit={previewMeeting} noValidate>
            <DateInput
              ref={dateRef}
              label="Meeting date"
              inputHint="DD/MM/YYYY"
              dateFormatOverride="dd/MM/yyyy"
              value={date.formattedValue}
              allowEmptyValue
              required
              error={error}
              onChange={(event) => {
                setDate(event.target.value);
                setError("");
                setPreview("");
              }}
            />
            <Select
              label="Meeting type"
              value={meetingType}
              onChange={(event) => {
                setMeetingType(event.target.value);
                setPreview("");
              }}
            >
              {meetingTypes.map((type) => (
                <Option key={type} text={type} value={type} />
              ))}
            </Select>
            <PreviewActions>
              <Button type="submit">Preview meeting</Button>
            </PreviewActions>
            <div role="status">
              {preview && (
                <Message variant="info" title="Your meeting preview">
                  {preview} This is a demo; no meeting has been booked.
                </Message>
              )}
            </div>
          </MeetingForm>
        </Tile>
      </ComponentPreview>
      <PreviewActions>
        <Link href="./?path=/docs/date-input--docs" target="_top">
          Explore Date Input
        </Link>
        <Link href="./?path=/docs/select--docs" target="_top">
          Select
        </Link>
        <Link href="./?path=/docs/message--docs" target="_top">
          Message
        </Link>
      </PreviewActions>
    </ComponentCard>
  );
};

export default MeetingPreview;
