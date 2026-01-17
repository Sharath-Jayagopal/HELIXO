import { TitleBar } from "@shopify/app-bridge-react";
import {
  Page,
  FormLayout,
  Text,
  TextField,
  ColorPicker,
  Select,
  Button,
  Form,
} from "@shopify/polaris";
import { useCallback, useState } from "react";
import MDatePicker from "../components/DatePicker";

export default function HomePage() {
  const [color, setColor] = useState({
    hue: 120,
    brightness: 1,
    saturation: 1,
  });

  const [timerName, setTimerName] = useState("");
  const [startDate, setStartDate] = useState(Date.now());
  const [endDate, setEndDate] = useState(Date.now());
  const [description, setDescription] = useState("");
  const [size, setSize] = useState("medium");
  const [position, setPosition] = useState("bottom");

  const handleSelectSizeChange = (val) => setSize(val);

  const handleSelectpositionChange = (val) => {
    setPosition(val);
  };

  const options = {
    timerSize: [
      { label: "Small", value: "small" },
      { label: "Medium", value: "medium" },
      { label: "Large", value: "large" },
    ],
    timerPosition: [
      { label: "Top", value: "top" },
      { label: "Middle", value: "middle" },
      { label: "Bottom", value: "bottom" },
    ],
  };

  async function createTimer(e) {
    e.preventDefault();

    const data = {
      timerName,
      startDate,
      endDate,
      description,
      color,
    };

    await fetch("/api/timers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    alert("Timer Created !!!!");
  }

  return (
    <>
      <Page>
        <TitleBar title="CountDown Timer Manager"></TitleBar>

        <FormLayout>
          <Form method="POST" onSubmit={createTimer}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <Text variant="headingMd" as="h1">
                  CountDown Timer Manager
                </Text>
                <Text variant="bodyXs" as="p">
                  Create and manage countdown timers for your promotions
                </Text>
              </div>
            </div>

            <TextField
              placeholder="Enter timer Name"
              label="Timer name"
              value={timerName}
              onChange={(value) => setTimerName(value)}
              autoComplete="off"
              requiredIndicator
            />

            <MDatePicker
              label={"Start Date"}
              date={startDate}
              setDate={setStartDate}
            />

            <MDatePicker
              label={"End Date"}
              date={endDate}
              setDate={setEndDate}
            />

            <TextField
              placeholder="Enter promotion description"
              label="promotion description"
              value={description}
              onChange={(value) => setDescription(value)}
              autoComplete="off"
              multiline={4}
              requiredIndicator
            />
            <ColorPicker onChange={setColor} color={color} />
            <Select
              label="Timer Size"
              options={options.timerSize}
              onChange={handleSelectSizeChange}
              value={size}
            />
            <Select
              label="Timer position"
              options={options.timerPosition}
              onChange={handleSelectpositionChange}
              value={position}
            />

            <Button submit={true}> Create Timer </Button>
          </Form>
        </FormLayout>
      </Page>
    </>
  );
}
