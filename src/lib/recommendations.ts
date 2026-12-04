import { careTips, serviceById } from "./demo-data";
import type {
  Booking,
  CareTip,
  CustomerState,
  Recommendation,
} from "./types";
import { formatDate, getLatestBooking, sortBookings } from "./utils";

function previousBooking(
  customer: CustomerState,
  serviceId: string,
): Booking | undefined {
  return sortBookings(customer.bookings).find(
    (booking) => booking.serviceId === serviceId,
  );
}

function recommendation(serviceId: string, reason: string): Recommendation {
  return {
    service: serviceById[serviceId],
    reason,
  };
}

export function getRecommendations(customer: CustomerState): Recommendation[] {
  const latest = getLatestBooking(customer);

  if (!latest) {
    return [];
  }

  if (latest.serviceId === "ac-service") {
    const electrical = previousBooking(customer, "electrical");
    const deepClean = previousBooking(customer, "deep-cleaning");

    return [
      recommendation(
        "appliance-repair",
        `Related to the AC service you completed on ${formatDate(latest.completedOn)}.`,
      ),
      recommendation(
        "electrical",
        electrical
          ? `You previously booked electrical work on ${formatDate(electrical.completedOn)} for a ceiling fan installation.`
          : `Another home-systems service alongside the AC work you completed on ${formatDate(latest.completedOn)}.`,
      ),
      recommendation(
        "deep-cleaning",
        deepClean
          ? `Your last deep clean was on ${formatDate(deepClean.completedOn)}. Revisit it whenever it suits you.`
          : `Related to the home-care history in this demo profile.`,
      ),
    ];
  }

  if (latest.serviceId === "deep-cleaning") {
    const pest = previousBooking(customer, "pest-control");
    const sofa = previousBooking(customer, "sofa-cleaning");
    const bathroom = previousBooking(customer, "bathroom-cleaning");

    return [
      recommendation(
        "pest-control",
        pest
          ? `You previously booked pest control on ${formatDate(pest.completedOn)}.`
          : `Related to the deep clean you completed on ${formatDate(latest.completedOn)}.`,
      ),
      recommendation(
        "sofa-cleaning",
        sofa
          ? `You previously booked sofa cleaning on ${formatDate(sofa.completedOn)}.`
          : `A related cleaning service alongside your deep clean on ${formatDate(latest.completedOn)}.`,
      ),
      recommendation(
        "bathroom-cleaning",
        bathroom
          ? `You previously booked bathroom cleaning on ${formatDate(bathroom.completedOn)}.`
          : `A related cleaning service alongside your deep clean on ${formatDate(latest.completedOn)}.`,
      ),
    ];
  }

  const related = customer.bookings
    .filter((booking) => booking.id !== latest.id)
    .slice(0, 3);

  return related.map((booking) =>
    recommendation(
      booking.serviceId,
      `You previously booked ${serviceById[booking.serviceId]?.shortName ?? "this service"} on ${formatDate(booking.completedOn)}.`,
    ),
  );
}

export function getRecommendationHeading(customer: CustomerState) {
  const latest = getLatestBooking(customer);
  const service = latest ? serviceById[latest.serviceId] : undefined;
  return service
    ? `Because you booked ${service.shortName}`
    : "Explore services for your home";
}

export function getCareTip(customer: CustomerState): CareTip {
  const latest = getLatestBooking(customer);
  return (
    (latest && careTips[latest.serviceId]) ??
    careTips.default
  );
}
