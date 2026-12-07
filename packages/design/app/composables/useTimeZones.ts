const timeZones = Intl.supportedValuesOf('timeZone');

export default function useTimeZones() {
  return timeZones;
}
