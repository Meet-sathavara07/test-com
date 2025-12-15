import { NextResponse } from "next/server";
import adminDB from "@/app/lib/admin/instant";
import { processAllReminders } from "@/app/services/reminderService";

export async function GET() {
  try {
    console.log('\n=== Testing User Queries ===');
    
    // Query 1: Users who never sent or received kudos
    const noActivityUsers = await adminDB.query({
      $users: {
        $: {
          where: {
            created_at: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() }
          }
        },
        kudos: {},
        kudo_receiver: {},
        user_profile: {
          $files: {}
        }
      }
    });

    console.log('\n=== Users with No Activity ===');
    console.log('Total users found:', noActivityUsers.$users?.length || 0);
    noActivityUsers.$users?.forEach((user: any) => {
      console.log('\nUser Details:');
      console.log('ID:', user.id);
      console.log('Email:', user.email);
      console.log('Name:', user.user_profile?.[0]?.name);
      console.log('Created At:', user.created_at);
      console.log('Kudos Sent:', user.kudos?.length || 0);
      console.log('Kudos Received:', user.kudo_receiver?.length || 0);
    });

    // Query 2: Users inactive for 15+ days
    const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
    const inactiveUsers = await adminDB.query({
      $users: {
        $: {
          where: {
            created_at: { $lt: fifteenDaysAgo }
          }
        },
        kudos: {
          $: {
            where: {
              created_at: { $lt: fifteenDaysAgo }
            }
          }
        },
        kudo_receiver: {
          $: {
            where: {
              created_at: { $lt: fifteenDaysAgo }
            }
          }
        },
        user_profile: {
          $files: {}
        }
      }
    });

    console.log('\n=== Users Inactive for 15+ Days ===');
    console.log('Total users found:', inactiveUsers.$users?.length || 0);
    inactiveUsers.$users?.forEach((user: any) => {
      const lastKudoSent = user.kudos?.[0]?.created_at;
      const lastKudoReceived = user.kudo_receiver?.[0]?.created_at;
      const lastActivity = Math.max(
        new Date(lastKudoSent || 0).getTime(),
        new Date(lastKudoReceived || 0).getTime()
      );
      
      if (Date.now() - lastActivity >= 15 * 24 * 60 * 60 * 1000) {
        console.log('\nUser Details:');
        console.log('ID:', user.id);
        console.log('Email:', user.email);
        console.log('Name:', user.user_profile?.[0]?.name);
        console.log('Created At:', user.created_at);
        console.log('Last Activity:', new Date(lastActivity).toISOString());
        console.log('Days Since Last Activity:', Math.floor((Date.now() - lastActivity) / (24 * 60 * 60 * 1000)));
        console.log('Kudos Sent:', user.kudos?.length || 0);
        console.log('Kudos Received:', user.kudo_receiver?.length || 0);
      }
    });

    // Query 3: Users who received kudos 1-2 days ago but haven't sent any back
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    const nonResponsiveUsers = await adminDB.query({
      kudos: {
        $: {
          where: {
            created_at: {
              $gt: twoDaysAgo,
              $lt: oneDayAgo
            }
          }
        },
        kudo_receiver: {
          $users: {
            user_profile: {
              $files: {}
            },
            kudos: {
              $: {
                where: {
                  created_at: { $gt: twoDaysAgo }
                }
              }
            }
          }
        }
      }
    });

    console.log('\n=== Non-Responsive Users (Received Kudos 1-2 Days Ago) ===');
    console.log('Total kudos found:', nonResponsiveUsers.kudos?.length || 0);
    
    const processedUsers = new Set(); // To avoid duplicate users
    
    nonResponsiveUsers.kudos?.forEach((kudo: any) => {
      kudo.kudo_receiver?.forEach((receiver: any) => {
        const user = receiver.$users?.[0];
        if (!user || processedUsers.has(user.id)) return;
        
        // Check if user has sent any kudos since receiving this one
        const hasSentKudosBack = user.kudos?.some((sentKudo: any) => 
          new Date(sentKudo.created_at) > new Date(kudo.created_at)
        );
        
        if (!hasSentKudosBack) {
          processedUsers.add(user.id);
          console.log('\nUser Details:');
          console.log('ID:', user.id);
          console.log('Email:', user.email);
          console.log('Name:', user.user_profile?.[0]?.name);
          console.log('Received Kudo At:', kudo.created_at);
          console.log('Days Since Received:', Math.floor((Date.now() - new Date(kudo.created_at).getTime()) / (24 * 60 * 60 * 1000)));
          console.log('Total Kudos Sent:', user.kudos?.length || 0);
          console.log('Total Kudos Received:', user.kudo_receiver?.length || 0);
        }
      });
    });

    // Now run the reminder processing
    console.log('\n=== Starting Reminder Processing ===');
    await processAllReminders();
    console.log('\n=== Reminder Processing Complete ===');

    return NextResponse.json({ 
      success: true, 
      message: "All tests completed successfully",
      results: {
        noActivityUsers: noActivityUsers.$users?.length || 0,
        inactiveUsers: inactiveUsers.$users?.length || 0,
        nonResponsiveUsers: processedUsers.size
      }
    });
  } catch (error) {
    console.error("Error executing tests:", error);
    return NextResponse.json({ success: false, error: "Failed to execute tests" }, { status: 500 });
  }
} 