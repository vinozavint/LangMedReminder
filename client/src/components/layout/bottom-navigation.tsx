import { Link, useLocation } from "wouter";
import { Home, Pill, BarChart3, User } from "lucide-react";

export default function BottomNavigation() {
  const [location] = useLocation();

  const navigation = [
    { name: "Home", href: "/", icon: Home, current: location === "/" },
    { name: "Medications", href: "/medications", icon: Pill, current: location === "/medications" },
    { name: "History", href: "/history", icon: BarChart3, current: location === "/history" },
    { name: "Profile", href: "/profile", icon: User, current: location === "/profile" },
  ];

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40">
      <div className="max-w-md mx-auto px-4 py-2">
        <div className="flex justify-around">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <button
                  className={`flex flex-col items-center py-2 px-3 transition-colors ${
                    item.current
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  <Icon className="h-5 w-5 mb-1" />
                  <span className="text-xs font-medium">{item.name}</span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
