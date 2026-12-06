import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Toaster } from '@/components/ui/sonner';

/*
  Same content as examples/demo/public/standard.html and legacy.html, built with real
  shadcn/ui components (Radix base, Nova preset), wired the way the shadcn docs show.
  Tests run this page with shadcnProfile (examples/demo/src/profiles/shadcn.profile.ts).
*/

interface Claim {
  code: string;
  requester: string;
}

const initialClaims: Claim[] = [
  { code: 'CL-001', requester: 'John Doe' },
  { code: 'CL-002', requester: 'Jane Smith' },
];

const claimTypes = ['Accident', 'Illness', 'Property'];

function ClaimForm() {
  const [email, setEmail] = useState('');
  const [emailConfirmation, setEmailConfirmation] = useState('');
  const [fullName, setFullName] = useState('');
  const [customer, setCustomer] = useState('');
  const [claimType, setClaimType] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (email.trim() === '') {
      setEmailError('Email is required');
      return;
    }
    setEmailError(undefined);

    const agreement = agreed ? 'agreed to terms' : 'not agreed';
    toast(`Saved: ${fullName} | ${claimType} | ${agreement} | customer: ${customer}`);
  }

  const isEmailInvalid = emailError !== undefined;

  return (
    <section data-testid="claim-form" className="rounded-lg border p-6">
      <h2 className="mb-4 text-lg font-semibold">New claim</h2>
      <form noValidate onSubmit={handleSubmit}>
        <FieldGroup>
          <Field data-invalid={isEmailInvalid || undefined}>
            <FieldLabel htmlFor="email">Email *</FieldLabel>
            <Input
              id="email"
              type="email"
              value={email}
              aria-invalid={isEmailInvalid || undefined}
              onChange={(event) => { setEmail(event.target.value); }}
            />
            {isEmailInvalid && <FieldError>{emailError}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="email-confirmation">Email confirmation</FieldLabel>
            <Input
              id="email-confirmation"
              type="email"
              value={emailConfirmation}
              onChange={(event) => { setEmailConfirmation(event.target.value); }}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="full-name">Full name</FieldLabel>
            <Input id="full-name" value={fullName} onChange={(event) => { setFullName(event.target.value); }} />
          </Field>

          {/* Placeholder only, no label */}
          <Field>
            <Input
              type="search"
              placeholder="Search customer"
              value={customer}
              onChange={(event) => { setCustomer(event.target.value); }}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="claim-type">Claim type</FieldLabel>
            <Select value={claimType} onValueChange={setClaimType}>
              <SelectTrigger id="claim-type">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {claimTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field orientation="horizontal">
            <Checkbox id="agree" checked={agreed} onCheckedChange={(checked) => { setAgreed(checked === true); }} />
            <FieldLabel htmlFor="agree">I agree to the terms</FieldLabel>
          </Field>

          <Button type="submit">Save</Button>
        </FieldGroup>
      </form>
    </section>
  );
}

function ClaimTable() {
  const [claims, setClaims] = useState<Claim[]>(initialClaims);
  const [isLoading, setIsLoading] = useState(false);

  // Reload: show a spinner for 800ms and hide the rows while loading
  function reloadClaims() {
    setIsLoading(true);
    setTimeout(() => {
      setClaims(initialClaims);
      setIsLoading(false);
    }, 800);
  }

  function deleteClaim(code: string) {
    setClaims((currentClaims) => currentClaims.filter((claim) => claim.code !== code));
  }

  return (
    <section data-testid="claim-table" className="rounded-lg border p-6">
      <h2 className="mb-4 text-lg font-semibold">Claims list</h2>
      <div className="mb-4 flex items-center gap-2">
        <Button variant="outline" onClick={reloadClaims}>Reload</Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Delete all</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
              <AlertDialogDescription>Delete all claims?</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => { setClaims([]); }}>Confirm</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {isLoading && <Spinner />}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Requester</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        {!isLoading && (
          <TableBody>
            {claims.map((claim) => (
              <TableRow key={claim.code}>
                <TableCell>{claim.code}</TableCell>
                <TableCell>{claim.requester}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => { deleteClaim(claim.code); }}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        )}
      </Table>
      {!isLoading && claims.length === 0 && <p className="mt-4 text-muted-foreground">No claims</p>}
    </section>
  );
}

export function App() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">Claims (shadcn/ui)</h1>
      <ClaimForm />
      <ClaimTable />
      <Toaster />
    </main>
  );
}
