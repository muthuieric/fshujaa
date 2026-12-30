import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Rocket, TriangleAlert } from "lucide-react";

interface AlertBannerProps {
  isCompleted: boolean;
  requiredFieldsCount: number;
  missingFieldsCount: number;
}

const AlertBanner = ({
  isCompleted,
  requiredFieldsCount,
  missingFieldsCount,
}: AlertBannerProps) => {
  return (
    <Alert
      variant={`${isCompleted ? "complete" : "destructive"}`}
    >
      {isCompleted ? (
        <Rocket className="h-4 w-4" />
      ) : (
        <TriangleAlert className="h-4 w-4" />
      )}
      <AlertTitle className="text-sm font-bold">
        {isCompleted ? "Ready to publish" : `${requiredFieldsCount - missingFieldsCount} of ${requiredFieldsCount} required parts done`}
      </AlertTitle>
      <AlertDescription className="text-sm">
        {isCompleted
          ? "Every required part is filled in."
          : "Fill in the parts marked * to publish."}
      </AlertDescription>
    </Alert>
  );
};

export default AlertBanner;
