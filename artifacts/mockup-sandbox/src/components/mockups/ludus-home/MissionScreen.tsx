import React from "react";

export function MissionScreen() {
  return (
    <div
      style={{
        width: 390,
        minHeight: 844,
        backgroundColor: "#141414",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* 1. HERO IMAGE BLOCK */}
      <div
        style={{
          width: "100%",
          height: 460,
          position: "relative",
          overflow: "hidden",
          background:
            "linear-gradient(180deg, #0A0A0A 0%, #1A1408 30%, #2A1F08 55%, #141414 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Layered radial gradient & texture */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 100%, rgba(212,168,75,0.15) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 1px, transparent 1px, transparent 4px)",
            pointerEvents: "none",
          }}
        />

        {/* Top bar */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            padding: "20px 24px",
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 700,
              fontSize: 16,
              color: "#FFFFFF",
              opacity: 0.9,
              letterSpacing: 2,
            }}
          >
            LUDUS
          </div>
          <div style={{ color: "#6A6A6A", fontSize: 16 }}>◎</div>
        </div>

        {/* Center-top area */}
        <div
          style={{
            marginTop: 40,
            fontSize: 11,
            fontWeight: 400,
            color: "rgba(255,255,255,0.5)",
            letterSpacing: 4,
            zIndex: 10,
          }}
        >
          WELCOME BACK
        </div>

        {/* Readiness Info */}
        <div
          style={{
            marginTop: 40,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            zIndex: 10,
          }}
        >
          <div
            style={{
              color: "#6A6A6A",
              fontSize: 9,
              letterSpacing: 4,
              marginBottom: -10,
              zIndex: 1,
            }}
          >
            READINESS
          </div>
          <div
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 900,
              fontSize: 120,
              color: "#FFFFFF",
              textShadow: "0 0 60px rgba(212,168,75,0.4)",
              lineHeight: 1,
            }}
          >
            66
          </div>
          <div
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 600,
              fontSize: 18,
              color: "#C0392B",
              marginTop: 4,
            }}
          >
            -19 TODAY
          </div>
          <div
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 400,
              fontSize: 10,
              color: "#D4A84B",
              letterSpacing: 2,
              marginTop: 8,
            }}
          >
            MEASURED — TAKE IT EASIER
          </div>
        </div>

        {/* Bottom fade */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 100,
            background: "linear-gradient(180deg, transparent 0%, #141414 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* 2. WORKOUT MISSION BLOCK */}
      <div
        style={{
          width: "100%",
          backgroundColor: "#1E1E1E",
          borderTop: "1px solid rgba(212,168,75,0.2)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "18px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div
            style={{
              color: "#6A6A6A",
              fontWeight: 600,
              fontSize: 9,
              letterSpacing: 2,
            }}
          >
            TODAY'S MISSION
          </div>
          <div
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 700,
              fontSize: 30,
              color: "#FFFFFF",
              lineHeight: 1.1,
            }}
          >
            Power / Strength
          </div>
          <div
            style={{
              color: "#D4A84B",
              fontWeight: 500,
              fontSize: 10,
              letterSpacing: 2,
            }}
          >
            STRENGTH PROTOCOL · 39 MIN
          </div>
        </div>
        <div
          style={{
            fontFamily: "'Oswald', sans-serif",
            fontSize: 36,
            color: "#D4A84B",
            paddingLeft: 20,
            cursor: "pointer",
          }}
        >
          ›
        </div>
      </div>

      {/* 3. ENTER THE ARENA CTA */}
      <div
        style={{
          width: "100%",
          height: 64,
          background: "linear-gradient(90deg, #C88A28, #D4A84B, #C48A25)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -1px 0 rgba(0,0,0,0.3), 0 4px 24px rgba(212,168,75,0.35)",
          cursor: "pointer",
          marginTop: "auto", // Push down towards bottom, or just let it sit. Actually layout says top to bottom.
        }}
      >
        <div
          style={{
            fontFamily: "'Oswald', sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: "#0A0A0A",
            letterSpacing: 8,
          }}
        >
          ENTER THE ARENA
        </div>
      </div>

      {/* 4. STREAK — RISING BARS */}
      <div style={{ padding: "30px 24px", marginTop: "auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                fontFamily: "'Oswald', sans-serif",
                color: "#FFFFFF",
                fontSize: 16,
                letterSpacing: 1,
              }}
            >
              YOUR WEEK
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                color: "#6A6A6A",
                fontSize: 10,
                letterSpacing: 1,
                fontWeight: 500,
              }}
            >
              3 DAYS STRONG
            </div>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                backgroundColor: "rgba(212,168,75,0.1)",
                border: "1px solid #D4A84B",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "#D4A84B",
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              3
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            height: 80,
          }}
        >
          {[
            { day: "M", status: "done" },
            { day: "T", status: "done" },
            { day: "W", status: "done" },
            { day: "T", status: "empty" },
            { day: "F", status: "empty" },
            { day: "S", status: "empty" },
            { day: "S", status: "today" },
          ].map((item, index) => {
            let height = "0%";
            let background = "transparent";
            let borderBottom = "none";
            let boxShadow = "none";

            if (item.status === "done") {
              height = "60%";
              background = "linear-gradient(180deg, #D4A84B 0%, #C88A28 100%)";
            } else if (item.status === "today") {
              height = "20%";
              background = "linear-gradient(180deg, #D4A84B 0%, #C88A28 100%)";
              boxShadow = "0 0 10px rgba(212,168,75,0.5)";
            } else if (item.status === "empty") {
              height = "2px";
              background = "transparent";
              borderBottom = "2px solid #D4A84B";
            }

            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 60,
                    display: "flex",
                    alignItems: "flex-end",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: item.status === "empty" ? "100%" : height,
                      background: background,
                      borderBottom: borderBottom,
                      boxShadow: boxShadow,
                      opacity: item.status === "empty" ? 0.3 : 1,
                    }}
                  />
                </div>
                <div
                  style={{
                    color: item.status === "today" ? "#D4A84B" : "#6A6A6A",
                    fontSize: 9,
                    fontWeight: item.status === "today" ? 700 : 500,
                  }}
                >
                  {item.day}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
