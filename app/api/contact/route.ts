// // app/api/contact/route.ts
// import { db } from '@/lib/db';
// import { NextResponse } from 'next/server';

// export async function POST(request: Request) {
//   try {
//     const data = await request.json();
    
//     // Save to database
//     const contact = await db.contact.create({
//       data: {
//         name: data.name,
//         email: data.email,
//         phone: data.phone,
//         message: data.message
//       }
//     });

//     return NextResponse.json(contact, { status: 201 });
//   } catch (error) {
//     console.error('Error saving contact:', error);
//     return NextResponse.json(
//       { error: 'Failed to save contact' },
//       { status: 500 }
//     );
//   }
// }