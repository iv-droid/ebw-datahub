import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Tv, CheckCircle2, XCircle } from "lucide-react";

interface ListingHostingSelectionProps {
  wantsToList: boolean | null;
  wantsToHost: boolean | null;
  onListingChoice: (choice: boolean) => void;
  onHostingChoice: (choice: boolean) => void;
}

export const ListingHostingSelection = ({
  wantsToList,
  wantsToHost,
  onListingChoice,
  onHostingChoice,
}: ListingHostingSelectionProps) => {
  return (
    <div className="space-y-6">
      {/* Listing Question - Always visible */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="bg-orange-100 p-3 rounded-xl">
              <Users className="w-6 h-6 text-orange-500" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Do you want to list on The ONE Board?
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Listing makes you discoverable to investors, executives, entrepreneurs, and collaborators worldwide. You can be hired, booked, and connected through the network.
              </p>
              <div className="flex gap-3">
                <Button
                  variant={wantsToList === true ? "default" : "outline"}
                  className={wantsToList === true 
                    ? "bg-green-500 hover:bg-green-600 text-white gap-2" 
                    : "border-gray-300 gap-2"
                  }
                  onClick={() => onListingChoice(true)}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Yes, I want to list
                </Button>
                <Button
                  variant={wantsToList === false ? "default" : "outline"}
                  className={wantsToList === false 
                    ? "bg-gray-500 hover:bg-gray-600 text-white gap-2" 
                    : "border-gray-300 gap-2"
                  }
                  onClick={() => onListingChoice(false)}
                >
                  <XCircle className="w-4 h-4" />
                  Not right now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ONETV Hosting Question - Always visible */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="bg-blue-100 p-3 rounded-xl">
              <Tv className="w-6 h-6 text-blue-500" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Do you want to host a show on ONETV?
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Host expert-led sessions to share your knowledge, grow your visibility, and connect with your audience. Shows are recorded and added to your ONE Board profile as a lasting showcase of your expertise.
              </p>
              <div className="flex gap-3">
                <Button
                  variant={wantsToHost === true ? "default" : "outline"}
                  className={wantsToHost === true 
                    ? "bg-green-500 hover:bg-green-600 text-white gap-2" 
                    : "border-gray-300 gap-2"
                  }
                  onClick={() => onHostingChoice(true)}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Yes, I want to host
                </Button>
                <Button
                  variant={wantsToHost === false ? "default" : "outline"}
                  className={wantsToHost === false 
                    ? "bg-gray-500 hover:bg-gray-600 text-white gap-2" 
                    : "border-gray-300 gap-2"
                  }
                  onClick={() => onHostingChoice(false)}
                >
                  <XCircle className="w-4 h-4" />
                  Not right now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};