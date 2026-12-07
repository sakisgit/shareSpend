
import { 
    createContext, 
    useState, 
    useContext, 
    useMemo, 
    useEffect,
    useRef
} from "react";
import {Expense, GroupData, Group } from '../types/types'
import { supabase } from '../supabaseClient/supabaseClient';
import { 
    fetchGroupData,
    upsertGroupData,
    fetchExpenses,
    addExpenseToDB,
    deleteExpenseFromDB,
    clearAllExpensesFromDB,
    fetchGroups, 
    createGroup, 
    updateGroupDataFromGroup, 
    fetchExpensesByGroup,
    updateExpensesGroupId,
    updateExpensesUserName,
    findNameClash,
    updateGroupsCreatorName,
    updateGroupNameAndMembers,
    joinGroup as joinGroupService,
    leaveGroup as leaveGroupService,
} from "../services/supabaseService";
import { toast } from "../toast/toast";
import { isOwnExpense } from "../utils/expenses";

export interface AppContextType {
    expenses:Expense[];
    groupData:GroupData;
    balance:number;
    userBalance:number;
    groups: Group[];
    selectedGroup: Group | null; 
    addExpense: (amount: string, description: string, category: string) => Promise<void>;
    deleteExpense: (id: number) => Promise<void>;
    clearExpenses: () => Promise<void>;
    checkExpense: (id: number) => Promise<void>;
    updateGroupData: (data: Partial<GroupData>) => void;
    saveGroupDataImmediately: (dataToSave?: Partial<GroupData>) => Promise<void>;
    resetAll: () => Promise<void>;
    settleBalance: () => Promise<void>;
    createNewGroup: (groupName: string, activeUsers: number) => Promise<void>; 
    selectGroup: (groupId: string) => void;
    loadGroups: () => Promise<void>;
    joinGroup: (groupPassword: string) => Promise<void>;
    leaveGroup: (groupId: string) => Promise<void>;
    /** True while the user's groups and expenses are still being loaded */
    isDataLoading: boolean;
};

export const AppContext = createContext<AppContextType | undefined>(undefined);

const AppContextProvider = ({children}: {children: React.ReactNode}) => {

    const [loading, setLoadingState]= useState(false); // Αρχίζει ως false, θα γίνει true μόνο όταν χρειάζεται
    // Becomes true once the first auth/data check has finished, so pages know when empty data really means "empty"
    const [hasSettled, setHasSettled] = useState(false);
    const setLoading = (value: boolean) => {
        setLoadingState(value);
        if (!value) setHasSettled(true);
    };
    const currentUserIdRef = useRef<string | null>(null);
    const mountEffectRanRef = useRef(false);
    const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const isInitialDataLoadRef = useRef<boolean>(true); // Ref για να παρακολουθούμε αν φορτώνονται δεδομένα

    const [expenses, setExpenses]=useState<Expense[]>([]);

    const [groupData, setGroupData] = useState<GroupData>({
        userName: '',
        nicknameUser: '',
        groupName: '',
        activeUsers: 10,
        totalGroupExpenses: 0.00,
        totalPaid: 0.00,
        userExpenses: 0.00
    });

    const [groups, setGroups] = useState<Group[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

    // Υπολογισμός balance με προστασία από division by zero - memoized για σωστό hot reload
    const balance = useMemo(() => {
        return groupData.activeUsers >= 2 
            ? groupData.totalGroupExpenses / groupData.activeUsers 
            : 0;
    }, [groupData.activeUsers, groupData.totalGroupExpenses]);

    const userBalance = useMemo(() => {
        return groupData.userExpenses - balance;
    }, [groupData.userExpenses, balance]);

    // ========== LISTEN FOR AUTH STATE CHANGES ==========
    // Καθάρισε τα groupData όταν αλλάζει ο user (logout/login)
    useEffect(() => {
        // Supabase waits for this callback before finishing sign-in, so awaiting Supabase calls
        // in here (fetchGroups → getUser) deadlocks the auth lock. Run the work right after instead.
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            // A new user signed in: their data is about to load, so don't show empty states meanwhile
            if (session?.user?.id && session.user.id !== currentUserIdRef.current) setHasSettled(false);
            setTimeout(async () => { try {
            console.log('Auth state change event:', event, 'User:', session?.user?.id || 'none');
            const newUserId = session?.user?.id || null;
            
            // Αν είναι SIGNED_OUT, καθάρισε τα δεδομένα και σταμάτησε το loading
            if (event === 'SIGNED_OUT') {
                console.log('SIGNED_OUT event detected');
                currentUserIdRef.current = null;
                mountEffectRanRef.current = false;
                isInitialDataLoadRef.current = true; // Reset για next login
                setGroupData({
                    userName: '',
                    nicknameUser: '',
                    groupName: '',
                    activeUsers: 10,
                    totalGroupExpenses: 0.00,
                    totalPaid: 0.00,
                    userExpenses: 0.00
                });
                setExpenses([]);
                setGroups([]);
                setSelectedGroup(null);
                setLoading(false);
                // Clear any pending timeout
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                    loadingTimeoutRef.current = null;
                }
                return;
            }
            
            // Αν είναι INITIAL_SESSION και δεν υπάρχει user, σταμάτησε το loading
            if (event === 'INITIAL_SESSION' && !newUserId) {
                console.log('INITIAL_SESSION with no user');
                setLoading(false);
                mountEffectRanRef.current = true;
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                    loadingTimeoutRef.current = null;
                }
                return;
            }
            
            // Αν ο user έχει αλλάξει (όχι απλά login του ίδιου user), καθάρισε τα groupData
            if (currentUserIdRef.current !== null && currentUserIdRef.current !== newUserId && newUserId !== null) {
                // Ενημέρωσε το currentUserIdRef ΠΡΙΝ καθαρίσεις
                currentUserIdRef.current = newUserId;
                
                // Περίμενε λίγο για να ολοκληρωθεί το auto-save
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // Καθάρισε όλα τα state
                setGroupData({
                    userName: '',
                    nicknameUser: '',
                    groupName: '',
                    activeUsers: 10,
                    totalGroupExpenses: 0.00,
                    totalPaid: 0.00,
                    userExpenses: 0.00
                });
                setExpenses([]);
                setGroups([]);
                setSelectedGroup(null);
                
                // Φόρτωσε τα δεδομένα του νέου user
                if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                    mountEffectRanRef.current = true; // Σήμα ότι το auth state change φορτώνει
                    setLoading(true);
                    try {
                        const loadedGroups = await fetchGroups();
                        setGroups(loadedGroups);
                        
                        const loadedGroupData = await fetchGroupData();
                        
                        // Φόρτωσε userName/nicknameUser πάντα (ανά user)
                        if (loadedGroupData) {
                            if (loadedGroupData.groupName) {
                                // Αν έχει group, φόρτωσε και expenses/totals
                                const matchingGroup = loadedGroups.find((g: Group) => g.name === loadedGroupData.groupName);
                                if (matchingGroup) {
                                    setSelectedGroup(matchingGroup);
                                    const groupExpenses = await fetchExpensesByGroup(matchingGroup.id);
                                    setExpenses(groupExpenses);
                                    
                                    const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                                        const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                                        const currentUserName = loadedGroupData.nicknameUser || loadedGroupData.userName || '';
                                        return {
                                            totalGroupExpenses: acc.totalGroupExpenses + amount,
                                            userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                                        };
                                    }, { totalGroupExpenses: 0, userExpenses: 0 });
                                    
                                    setGroupData({
                                        userName: loadedGroupData.userName || '',
                                        nicknameUser: loadedGroupData.nicknameUser || '',
                                        groupName: loadedGroupData.groupName,
                                        activeUsers: loadedGroupData.activeUsers,
                                        totalGroupExpenses: totals.totalGroupExpenses,
                                        totalPaid: loadedGroupData.totalPaid || 0.00,
                                        userExpenses: totals.userExpenses
                                    });
                                } else {
                                    // Αν το group δεν υπάρχει πια, φόρτωσε μόνο userName/nicknameUser
                                    setGroupData({
                                        userName: loadedGroupData.userName || '',
                                        nicknameUser: loadedGroupData.nicknameUser || '',
                                        groupName: '',
                                        activeUsers: 10,
                                        totalGroupExpenses: 0.00,
                                        totalPaid: 0.00,
                                        userExpenses: 0.00
                                    });
                                    setExpenses([]);
                                }
                            } else {
                                // Αν δεν έχει group, φόρτωσε μόνο userName/nicknameUser
                                setGroupData({
                                    userName: loadedGroupData.userName || '',
                                    nicknameUser: loadedGroupData.nicknameUser || '',
                                    groupName: '',
                                    activeUsers: 10,
                                    totalGroupExpenses: 0.00,
                                    totalPaid: 0.00,
                                    userExpenses: 0.00
                                });
                                setExpenses([]);
                            }
                        } else {
                            // Αν δεν υπάρχει groupData, ξεκίνα με κενά
                            setGroupData({
                                userName: '',
                                nicknameUser: '',
                                groupName: '',
                                activeUsers: 10,
                                totalGroupExpenses: 0.00,
                                totalPaid: 0.00,
                                userExpenses: 0.00
                            });
                            setExpenses([]);
                        }
                    } catch (error) {
                        console.error('Error loading data after user change:', error);
                    } finally {
                        setLoading(false);
                        if (loadingTimeoutRef.current) {
                            clearTimeout(loadingTimeoutRef.current);
                            loadingTimeoutRef.current = null;
                        }
                    }
                }
            } else if (newUserId && currentUserIdRef.current === null && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
                // Πρώτη φορά login ή re-login (μετά logout) ή initial session - φόρτωσε τα δεδομένα
                console.log('Loading data for user:', newUserId, 'Event:', event);
                mountEffectRanRef.current = true; // Σήμα ότι το auth state change φορτώνει
                currentUserIdRef.current = newUserId;
                
                // Καθάρισε το mount effect timeout αν υπάρχει
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                    loadingTimeoutRef.current = null;
                }
                
                setLoading(true);
                
                // Helper function για timeout - ορίζεται πριν το try block
                const withTimeout = <T,>(promise: Promise<T>, timeoutMs: number, errorMsg: string): Promise<T> => {
                    return Promise.race([
                        promise,
                        new Promise<T>((_, reject) => 
                            setTimeout(() => reject(new Error(`${errorMsg} (timeout after ${timeoutMs}ms)`)), timeoutMs)
                        )
                    ]);
                };
                
                // Χρησιμοποίησε timeout για να εξασφαλίσεις ότι το finally τρέχει
                // Αποθήκευσε το στο loadingTimeoutRef για να μπορεί να καθαριστεί
                // Timeout 5 δευτερόλεπτα - αν δεν φορτώσει, ας σπάσει
                loadingTimeoutRef.current = setTimeout(() => {
                    if (loadingTimeoutRef.current) {
                        console.warn('Auth state change: Timeout reached (5s), forcing loading to false');
                        setLoading(false);
                        loadingTimeoutRef.current = null;
                    }
                }, 5000);
                
                try {
                    // Φόρτωσε groups και groupData παράλληλα για να γίνει πιο γρήγορα
                    console.log('Auth state change: Fetching groups and group data in parallel...');
                    
                    // Προσθήκη timeout helper για κάθε request
                    const fetchWithTimeout = <T,>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> => {
                        return Promise.race([
                            promise,
                            new Promise<T>((resolve) => {
                                setTimeout(() => {
                                    console.warn(`Request timeout after ${timeoutMs}ms, using fallback`);
                                    resolve(fallback);
                                }, timeoutMs);
                            })
                        ]).catch(() => fallback);
                    };
                    
                    let [loadedGroups, loadedGroupData] = await Promise.all([
                        fetchWithTimeout(
                            fetchGroups().catch((error) => {
                                console.error('Auth state change: Error in fetchGroups:', error);
                                return [];
                            }),
                            3000, // 3s timeout για groups - αν δεν φορτώσει, ας σπάσει
                            [] // fallback: empty array
                        ),
                        fetchWithTimeout(
                            fetchGroupData().catch((error) => {
                                console.error('Auth state change: Error in fetchGroupData:', error);
                                return null;
                            }),
                            3000, // 3s timeout για groupData - αν δεν φορτώσει, ας σπάσει
                            null // fallback: null
                        )
                    ]);
                    console.log('Auth state change: Groups loaded:', loadedGroups.length);
                    console.log('Auth state change: Group data loaded:', loadedGroupData ? 'yes' : 'no');
                    
                    // Αν τα requests timeout-άρουν, θέσε empty values για να συνεχίσει το app
                    if (!loadedGroups || loadedGroups.length === 0) {
                        console.warn('Auth state change: No groups loaded (possibly timeout), using empty array');
                        loadedGroups = [];
                    }
                    
                    setGroups(loadedGroups);
                    
                    // ΠΑΝΤΑ επιλέξτε το πιο πρόσφατο group (ακόμα και αν υπάρχει groupName στο groupData)
                    let mostRecentGroup: Group | null = null;
                    if (loadedGroups.length > 0) {
                        // Ταξινόμησε τα groups κατά created_at (πιο πρόσφατο πρώτο)
                        const sortedGroups = [...loadedGroups].sort((a, b) => {
                            const dateA = a.createdAt?.getTime() || 0;
                            const dateB = b.createdAt?.getTime() || 0;
                            return dateB - dateA; // Descending order
                        });
                        mostRecentGroup = sortedGroups[0];
                        setSelectedGroup(mostRecentGroup);
                        console.log('Auth state change: Selected most recent group:', mostRecentGroup.name);
                    }
                    
                    // Φόρτωσε userName/nicknameUser πάντα (ανά user)
                    if (loadedGroupData) {
                        // Αν υπάρχει πιο πρόσφατο group, φόρτωσε τα expenses του
                        if (mostRecentGroup) {
                            console.log('Auth state change: Fetching expenses for most recent group:', mostRecentGroup.id);
                            
                            // Προσθήκη timeout για expenses - αν δεν φορτώσει, ας σπάσει
                            const groupExpensesResult = await fetchWithTimeout(
                                fetchExpensesByGroup(mostRecentGroup.id).catch((error) => {
                                    console.error('Auth state change: Error in fetchExpensesByGroup:', error);
                                    return [];
                                }),
                                2000, // 2s timeout για expenses - αν δεν φορτώσει, ας σπάσει
                                [] // fallback: empty array
                            );
                            const groupExpenses: Expense[] = Array.isArray(groupExpensesResult) ? groupExpensesResult : [];
                            console.log('Auth state change: Expenses loaded:', groupExpenses.length);
                            setExpenses(groupExpenses);
                            
                            const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                                const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                                const currentUserName = loadedGroupData?.nicknameUser || loadedGroupData?.userName || '';
                                return {
                                    totalGroupExpenses: acc.totalGroupExpenses + amount,
                                    userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                                };
                            }, { totalGroupExpenses: 0, userExpenses: 0 });
                            
                            // ΣΗΜΑΝΤΙΚΟ: Φόρτωσε τα userName/nicknameUser από το loadedGroupData
                            setGroupData({
                                userName: loadedGroupData?.userName || '',
                                nicknameUser: loadedGroupData?.nicknameUser || '',
                                groupName: mostRecentGroup.name,
                                activeUsers: mostRecentGroup.members,
                                totalGroupExpenses: totals.totalGroupExpenses,
                                totalPaid: loadedGroupData?.totalPaid || 0.00,
                                userExpenses: totals.userExpenses
                            });
                            console.log('Auth state change: Set groupData with userName:', loadedGroupData?.userName, 'nicknameUser:', loadedGroupData?.nicknameUser);
                        } else {
                            // Αν δεν υπάρχουν groups, φόρτωσε μόνο userName/nicknameUser
                            setGroupData({
                                userName: loadedGroupData?.userName || '',
                                nicknameUser: loadedGroupData?.nicknameUser || '',
                                groupName: '',
                                activeUsers: 10,
                                totalGroupExpenses: 0.00,
                                totalPaid: loadedGroupData?.totalPaid || 0.00,
                                userExpenses: 0.00
                            });
                            setExpenses([]);
                        }
                    } else {
                        // Αν timeout-άρει το fetchGroupData, μην κάνεις retry - απλά θέσε default values
                        console.warn('Auth state change: No groupData loaded (possibly timeout), using default values');
                        
                        // Επιλέξτε το πιο πρόσφατο group αν υπάρχει
                        if (loadedGroups.length > 0) {
                            // Ταξινόμησε τα groups κατά created_at (πιο πρόσφατο πρώτο)
                            const sortedGroups = [...loadedGroups].sort((a, b) => {
                                const dateA = a.createdAt?.getTime() || 0;
                                const dateB = b.createdAt?.getTime() || 0;
                                return dateB - dateA; // Descending order
                            });
                            const mostRecentGroup = sortedGroups[0];
                            setSelectedGroup(mostRecentGroup);
                            
                            // Φόρτωσε τα expenses του πιο πρόσφατου group
                            const groupExpensesResult = await fetchWithTimeout(
                                fetchExpensesByGroup(mostRecentGroup.id).catch((error) => {
                                    console.error('Auth state change: Error in fetchExpensesByGroup:', error);
                                    return [];
                                }),
                                5000,
                                []
                            );
                            const groupExpenses: Expense[] = Array.isArray(groupExpensesResult) ? groupExpensesResult : [];
                            setExpenses(groupExpenses);
                            
                            const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                                const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                                return {
                                    totalGroupExpenses: acc.totalGroupExpenses + amount,
                                    userExpenses: acc.userExpenses + amount
                                };
                            }, { totalGroupExpenses: 0, userExpenses: 0 });
                            
                            // Θέσε default values (χωρίς userName/nicknameUser γιατί timeout-άρανε)
                            setGroupData({
                                userName: '',
                                nicknameUser: '',
                                groupName: mostRecentGroup.name,
                                activeUsers: mostRecentGroup.members,
                                totalGroupExpenses: totals.totalGroupExpenses,
                                totalPaid: 0.00,
                                userExpenses: totals.userExpenses
                            });
                        } else {
                            // Αν δεν υπάρχουν groups, θέσε default values
                            setGroupData({
                                userName: '',
                                nicknameUser: '',
                                groupName: '',
                                activeUsers: 10,
                                totalGroupExpenses: 0.00,
                                totalPaid: 0.00,
                                userExpenses: 0.00
                            });
                            setExpenses([]);
                        }
                    }
                    
                    console.log('Auth state change: All data loaded successfully');
                } catch (error) {
                    console.error('Error loading data after re-login:', error);
                    // Σε περίπτωση error, βεβαιώσου ότι τα βασικά state είναι set
                    setGroupData({
                        userName: '',
                        nicknameUser: '',
                        groupName: '',
                        activeUsers: 10,
                        totalGroupExpenses: 0.00,
                        totalPaid: 0.00,
                        userExpenses: 0.00
                    });
                    setExpenses([]);
                    setGroups([]);
                    setSelectedGroup(null);
                } finally {
                    // Καθάρισε το timeout - αυτό πρέπει να τρέξει πάντα
                    if (loadingTimeoutRef.current) {
                        clearTimeout(loadingTimeoutRef.current);
                        loadingTimeoutRef.current = null;
                    }
                    console.log('Auth state change: Setting loading to false in finally block');
                    setLoading(false);
                    // Σήμα ότι ολοκληρώθηκε το initial load
                    isInitialDataLoadRef.current = false;
                    console.log('Auth state change: Loading set to false, component should render now');
                }
            } else if (!newUserId && currentUserIdRef.current !== null) {
                // Αν ο user έγινε null (logout) αλλά δεν ήταν SIGNED_OUT event
                currentUserIdRef.current = null;
                mountEffectRanRef.current = false;
                setGroupData({
                    userName: '',
                    nicknameUser: '',
                    groupName: '',
                    activeUsers: 10,
                    totalGroupExpenses: 0.00,
                    totalPaid: 0.00,
                    userExpenses: 0.00
                });
                setExpenses([]);
                setGroups([]);
                setSelectedGroup(null);
                setLoading(false);
                // Clear any pending timeout
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                    loadingTimeoutRef.current = null;
                }
            } else if (!newUserId && currentUserIdRef.current === null) {
                // Αν δεν υπάρχει user και δεν είχαμε user πριν, απλά σταμάτησε το loading
                setLoading(false);
                // Clear any pending timeout
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                    loadingTimeoutRef.current = null;
                }
            }
        } finally { setHasSettled(true); } }, 0);
        });

        return () => subscription.unsubscribe();
    }, []);

    // ========== LOAD DATA ON MOUNT ==========
    useEffect(() => {
        let isMounted = true;
        
        // Safety timeout: αν το loading δεν γίνει false σε 3 δευτερόλεπτα, κάντο manually - αν δεν φορτώσει, ας σπάσει
        loadingTimeoutRef.current = setTimeout(() => {
            if (isMounted && !mountEffectRanRef.current) {
                console.warn('Mount effect: Loading timeout reached, forcing loading to false');
                setLoading(false);
                mountEffectRanRef.current = true;
            }
        }, 3000);

        const loadData= async () => {
            try {
                console.log('Mount effect: Starting loadData');
                
                // Έλεγξε αμέσως αν υπάρχει user (χωρίς delay)
                const { data: { user: initialUser } } = await supabase.auth.getUser();
                const initialUserId = initialUser?.id || null;
                
                // Αν δεν υπάρχει user, σταμάτησε αμέσως
                if (!initialUserId) {
                    console.log('Mount effect: No user found immediately, setting loading to false');
                    setLoading(false);
                    mountEffectRanRef.current = true;
                    if (loadingTimeoutRef.current) {
                        clearTimeout(loadingTimeoutRef.current);
                        loadingTimeoutRef.current = null;
                    }
                    return;
                }
                
                // Περίμενε λίγο για να δούμε αν το auth state change θα τρέξει πρώτο
                // Μειώσαμε το delay σε 50ms για πιο γρήγορο loading
                await new Promise(resolve => setTimeout(resolve, 50));
                
                if (!isMounted) {
                    console.log('Mount effect: Component unmounted, returning');
                    return;
                }
                
                // Αν το auth state change έχει ήδη φορτώσει τα δεδομένα, μην φορτώσεις ξανά
                if (mountEffectRanRef.current) {
                    console.log('Mount effect: Auth state change already loaded data, skipping');
                    setLoading(false);
                    if (loadingTimeoutRef.current) {
                        clearTimeout(loadingTimeoutRef.current);
                        loadingTimeoutRef.current = null;
                    }
                    return;
                }
                
                // Πάρε το current user ID ξανά (μπορεί να έχει αλλάξει)
                const { data: { user } } = await supabase.auth.getUser();
                const userId = user?.id || null;
                
                console.log('Mount effect: User ID:', userId);
                
                if (!isMounted) {
                    setLoading(false);
                    return;
                }
                
                // Αν δεν υπάρχει user, μην φορτώσεις δεδομένα
                if (!userId) {
                    console.log('Mount effect: No user after delay, setting loading to false');
                    setLoading(false);
                    mountEffectRanRef.current = true;
                    if (loadingTimeoutRef.current) {
                        clearTimeout(loadingTimeoutRef.current);
                        loadingTimeoutRef.current = null;
                    }
                    return;
                }
                
                // Αν ο user έχει αλλάξει (από auth state change), μην φορτώσεις
                if (currentUserIdRef.current !== null && currentUserIdRef.current !== userId) {
                    console.log('Mount effect: User changed, skipping');
                    setLoading(false);
                    mountEffectRanRef.current = true;
                    if (loadingTimeoutRef.current) {
                        clearTimeout(loadingTimeoutRef.current);
                        loadingTimeoutRef.current = null;
                    }
                    return;
                }
                
                // Μόνο αν υπάρχει user, θέσε loading = true
                console.log('Mount effect: Setting loading to true and loading data');
                setLoading(true);
                currentUserIdRef.current = userId;
                
                // Προσθήκη timeout helper για κάθε request
                const fetchWithTimeout = <T,>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> => {
                    return Promise.race([
                        promise,
                        new Promise<T>((resolve) => {
                            setTimeout(() => {
                                console.warn(`Mount effect: Request timeout after ${timeoutMs}ms, using fallback`);
                                resolve(fallback);
                            }, timeoutMs);
                        })
                    ]).catch(() => fallback);
                };
                
                // Φόρτωσε groups και groupData παράλληλα για πιο γρήγορο loading
                const [loadedGroups, loadedGroupData] = await Promise.all([
                    fetchWithTimeout(
                        fetchGroups().catch((error) => {
                            console.error('Mount effect: Error in fetchGroups:', error);
                            return [];
                        }),
                        3000, // 3s timeout για groups - αν δεν φορτώσει, ας σπάσει
                        [] // fallback: empty array
                    ),
                    fetchWithTimeout(
                        fetchGroupData().catch((error) => {
                            console.error('Mount effect: Error in fetchGroupData:', error);
                            return null;
                        }),
                        3000, // 3s timeout για groupData - αν δεν φορτώσει, ας σπάσει
                        null // fallback: null
                    )
                ]);
                setGroups(loadedGroups);
                
                // ΠΑΝΤΑ επιλέξτε το πιο πρόσφατο group (ακόμα και αν υπάρχει groupName στο groupData)
                let mostRecentGroup: Group | null = null;
                if (loadedGroups.length > 0) {
                    // Ταξινόμησε τα groups κατά created_at (πιο πρόσφατο πρώτο)
                    const sortedGroups = [...loadedGroups].sort((a, b) => {
                        const dateA = a.createdAt?.getTime() || 0;
                        const dateB = b.createdAt?.getTime() || 0;
                        return dateB - dateA; // Descending order
                    });
                    mostRecentGroup = sortedGroups[0];
                    setSelectedGroup(mostRecentGroup);
                    console.log('Mount effect: Selected most recent group:', mostRecentGroup.name);
                }
                
                // Φόρτωσε userName/nicknameUser πάντα (ανά user)
                if (loadedGroupData) {
                    // Αν υπάρχει πιο πρόσφατο group, φόρτωσε τα expenses του
                    if (mostRecentGroup) {
                        // Φόρτωσε τα expenses του group (όλων των users) με timeout
                        const groupExpensesResult = await fetchWithTimeout(
                            fetchExpensesByGroup(mostRecentGroup.id).catch((error) => {
                                console.error('Mount effect: Error in fetchExpensesByGroup:', error);
                                return [];
                            }),
                            2000, // 2s timeout για expenses - αν δεν φορτώσει, ας σπάσει
                            [] // fallback: empty array
                        );
                        const groupExpenses: Expense[] = Array.isArray(groupExpensesResult) ? groupExpensesResult : [];
                        setExpenses(groupExpenses);
                        
                        // Υπολόγισε τα totals από τα expenses
                        const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                            const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                            const currentUserName = loadedGroupData?.nicknameUser || loadedGroupData?.userName || '';
                            return {
                                totalGroupExpenses: acc.totalGroupExpenses + amount,
                                userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                            };
                        }, { totalGroupExpenses: 0, userExpenses: 0 });
                        
                        // ΣΗΜΑΝΤΙΚΟ: Φόρτωσε τα userName/nicknameUser από το loadedGroupData
                        setGroupData({
                            userName: loadedGroupData?.userName || '',
                            nicknameUser: loadedGroupData?.nicknameUser || '',
                            groupName: mostRecentGroup.name,
                            activeUsers: mostRecentGroup.members,
                            totalGroupExpenses: totals.totalGroupExpenses,
                            totalPaid: loadedGroupData?.totalPaid || 0.00,
                            userExpenses: totals.userExpenses
                        });
                        console.log('Mount effect: Set groupData with userName:', loadedGroupData?.userName, 'nicknameUser:', loadedGroupData?.nicknameUser);
                    } else {
                        // Αν δεν υπάρχουν groups, φόρτωσε μόνο userName/nicknameUser
                        setGroupData({
                            userName: loadedGroupData?.userName || '',
                            nicknameUser: loadedGroupData?.nicknameUser || '',
                            groupName: '',
                            activeUsers: 10,
                            totalGroupExpenses: 0.00,
                            totalPaid: loadedGroupData?.totalPaid || 0.00,
                            userExpenses: 0.00
                        });
                        setExpenses([]);
                    }
                } else {
                    // Αν δεν υπάρχει groupData, φόρτωσε ξανά για να πάρεις τα userName/nicknameUser
                    // (μπορεί να μην έχουν φορτωθεί σωστά)
                    const retryGroupData = await fetchGroupData();
                    
                    // Επιλέξτε το πιο πρόσφατο group αν υπάρχει
                    if (loadedGroups.length > 0) {
                        const sortedGroups = [...loadedGroups].sort((a, b) => {
                            const dateA = a.createdAt?.getTime() || 0;
                            const dateB = b.createdAt?.getTime() || 0;
                            return dateB - dateA;
                        });
                        const mostRecentGroup = sortedGroups[0];
                        setSelectedGroup(mostRecentGroup);
                        
                        const groupExpensesResult = await fetchWithTimeout(
                            fetchExpensesByGroup(mostRecentGroup.id).catch((error) => {
                                console.error('Mount effect: Error in fetchExpensesByGroup:', error);
                                return [];
                            }),
                            5000,
                            []
                        );
                        const groupExpenses: Expense[] = Array.isArray(groupExpensesResult) ? groupExpensesResult : [];
                        setExpenses(groupExpenses);
                        
                        const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                            const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                            const currentUserName = retryGroupData?.nicknameUser || retryGroupData?.userName || '';
                            return {
                                totalGroupExpenses: acc.totalGroupExpenses + amount,
                                userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                            };
                        }, { totalGroupExpenses: 0, userExpenses: 0 });
                        
                        // ΣΗΜΑΝΤΙΚΟ: Φόρτωσε τα userName/nicknameUser από το retryGroupData
                        setGroupData({
                            userName: retryGroupData?.userName || '',
                            nicknameUser: retryGroupData?.nicknameUser || '',
                            groupName: mostRecentGroup.name,
                            activeUsers: mostRecentGroup.members,
                            totalGroupExpenses: totals.totalGroupExpenses,
                            totalPaid: retryGroupData?.totalPaid || 0.00,
                            userExpenses: totals.userExpenses
                        });
                        console.log('Mount effect: Set groupData with userName from retry:', retryGroupData?.userName, 'nicknameUser:', retryGroupData?.nicknameUser);
                    } else {
                        // Αν δεν υπάρχουν groups, φόρτωσε μόνο userName/nicknameUser
                        setGroupData({
                            userName: retryGroupData?.userName || '',
                            nicknameUser: retryGroupData?.nicknameUser || '',
                            groupName: '',
                            activeUsers: 10,
                            totalGroupExpenses: 0.00,
                            totalPaid: retryGroupData?.totalPaid || 0.00,
                            userExpenses: 0.00
                        });
                        setExpenses([]);
                    }
                }

            } catch (error) {
                console.error('Mount effect: Error loading data:', error);
            } finally {
                if (isMounted) {
                    console.log('Mount effect: Setting loading to false in finally block');
                    setLoading(false);
                    mountEffectRanRef.current = true;
                    // Σήμα ότι ολοκληρώθηκε το initial load
                    isInitialDataLoadRef.current = false;
                }
                // Clear the safety timeout
                if (loadingTimeoutRef.current) {
                    clearTimeout(loadingTimeoutRef.current);
                    loadingTimeoutRef.current = null;
                }
            }
        };
        
        loadData();

        // Cleanup function
        return () => {
            isMounted = false;
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
                loadingTimeoutRef.current = null;
            }
        };
    },[]);

     // ========== GROUP OPERATIONS ==========
     const createNewGroup = async (groupName: string, activeUsers: number) => {
        try {
            console.log('Creating group:', { groupName, activeUsers });
            
            const MAX_GROUPS = 5;
        
            // Έλεγχος πριν δημιουργήσει
            if (groups.length >= MAX_GROUPS) {
                toast.error(`You can have up to ${MAX_GROUPS} groups`, 'Leave a group before creating a new one.');
                return;
            };

            // Δημιούργησε το group στη βάση
            const newGroupData = await createGroup(groupName, activeUsers);
            
            if (!newGroupData) {
                console.error('createGroup returned null');
                // Το error message έχει ήδη εμφανιστεί από το createGroup
                return;
            };

            console.log('Group created successfully:', newGroupData);

            // Ενημέρωσε το groupData με το όνομα και τον αριθμό
            // ΣΗΜΑΝΤΙΚΟ: Διατήρησε τα userName και nicknameUser από το τρέχον groupData
            updateGroupData({
                groupName: groupName,
                activeUsers: activeUsers,
                // Διατήρησε τα userName και nicknameUser - μην τα αντικαταστήσεις!
                userName: groupData.userName,
                nicknameUser: groupData.nicknameUser,
                totalPaid: groupData.totalPaid
            });

            // Αποθήκευσε στη βάση (σε background) - χρησιμοποίησε saveGroupDataImmediately
            setTimeout(async () => {
                try {
                    await saveGroupDataImmediately();
                } catch (error) {
                    console.error('Error saving group data after create:', error);
                }
            }, 100);

            // Φόρτωσε ξανά τα groups και βρες το νέο group
            const updatedGroups = await fetchGroups();
            setGroups(updatedGroups);
            
            // Επιλέξτε το νέο group ως active
            const newGroup = updatedGroups.find((g: Group) => g.groupPassword === newGroupData.groupPassword);
            if (newGroup) {
                setSelectedGroup(newGroup);
                toast.success(`Group "${groupName}" created`, `Share the password ${newGroupData.groupPassword} so friends can join.`);
                // Φόρτωσε τα expenses του group (θα είναι κενά γιατί είναι νέο group)
                const groupExpenses = await fetchExpensesByGroup(newGroup.id);
                setExpenses(groupExpenses);
            } else {
                console.warn('New group not found in updated groups list');
            };

        } catch (error) {

            console.error('Error in createNewGroup:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            toast.error("Couldn't create the group", errorMessage);
        }
    };

    /**
     * Επιλέγει ένα group και ενημερώνει το groupData
     */
    const selectGroup = async (groupId: string) => {
        const group = groups.find(g => g.id === groupId);
        if (!group) return;

        setSelectedGroup(group);
        
        // Φόρτωσε τα expenses του group
        const groupExpenses = await fetchExpensesByGroup(groupId);
        setExpenses(groupExpenses);

        // Υπολόγισε τα totals από τα expenses
        const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
            const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
            const currentUserName = groupData.nicknameUser || groupData.userName || '';
            return {
                totalGroupExpenses: acc.totalGroupExpenses + amount,
                userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
            };
        }, { totalGroupExpenses: 0, userExpenses: 0 });

        // Ενημέρωσε το groupData με τα στοιχεία του επιλεγμένου group
        // ΣΗΜΑΝΤΙΚΟ: Διατήρησε τα userName και nicknameUser από το τρέχον groupData
        updateGroupData({
            groupName: group.name,
            activeUsers: group.members,
            totalGroupExpenses: totals.totalGroupExpenses,
            userExpenses: totals.userExpenses,
            // Διατήρησε τα userName και nicknameUser - μην τα αντικαταστήσεις!
            userName: groupData.userName,
            nicknameUser: groupData.nicknameUser,
            totalPaid: groupData.totalPaid
        });

        // Αποθήκευσε στη βάση (σε background για να μην μπλοκάρει)
        // Χρησιμοποίησε το saveGroupDataImmediately για να αποθηκευτούν ΟΛΑ τα fields
        setTimeout(async () => {
            try {
                await saveGroupDataImmediately();
            } catch (error) {
                console.error('Error saving group data after select:', error);
            }
        }, 100);
    };

     /**
     * Φορτώνει τα groups από τη βάση
     */
    const loadGroups = async () => {
        try {
            const loadedGroups = await fetchGroups();
            setGroups(loadedGroups);
            
            // Αν δεν υπάρχει selectedGroup και υπάρχουν groups, επιλέξτε το πιο πρόσφατο
            if (loadedGroups.length > 0 && !selectedGroup) {
                const sortedGroups = [...loadedGroups].sort((a, b) => {
                    const dateA = a.createdAt?.getTime() || 0;
                    const dateB = b.createdAt?.getTime() || 0;
                    return dateB - dateA; // Descending order
                });
                const mostRecentGroup = sortedGroups[0];
                console.log('loadGroups: Auto-selecting most recent group:', mostRecentGroup.name);
                await selectGroup(mostRecentGroup.id);
            }
        } catch (error) {
            console.error('Error loading groups:', error);
        };
    };
    
    // Effect για αυτόματη επιλογή του πιο πρόσφατου group όταν φορτώνονται τα groups
    useEffect(() => {
        if (groups.length > 0 && !selectedGroup && !loading) {
            const sortedGroups = [...groups].sort((a, b) => {
                const dateA = a.createdAt?.getTime() || 0;
                const dateB = b.createdAt?.getTime() || 0;
                return dateB - dateA; // Descending order
            });
            const mostRecentGroup = sortedGroups[0];
            if (mostRecentGroup) {
                console.log('AppContext: Auto-selecting most recent group:', mostRecentGroup.name);
                selectGroup(mostRecentGroup.id);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groups.length, selectedGroup, loading]); // Χρησιμοποιούμε groups.length αντί για groups για να αποφύγουμε infinite loop

    // ========== AUTO-SAVE GROUP DATA ==========
    // Αποθήκευση στο Supabase κάθε φορά που αλλάζει το groupData
    useEffect(() => { 
        // Μην αποθηκεύσεις κατά το initial load - μόνο όταν ο χρήστης κάνει αλλαγές
        if (!loading && !isInitialDataLoadRef.current) {
            const saveGroupData = async () => {
                // ΣΗΜΑΝΤΙΚΟ: Αποθήκευσε ΠΑΝΤΑ τα userName/nicknameUser, ακόμα και αν είναι κενά
                // Αποθήκευσε αν έχει userName, nicknameUser, ή groupName
                // ΑΛΛΑ αποθήκευσε ΠΑΝΤΑ αν έχει userName ή nicknameUser (ακόμα και αν είναι κενά strings)
                const hasUserNameOrNickname = groupData.userName || groupData.nicknameUser;
                const hasGroupName = groupData.groupName;
                
                if (hasUserNameOrNickname || hasGroupName) {
                    try {
                        // Διάβασε πρώτα τα υπάρχοντα δεδομένα από τη βάση για να διατηρήσεις τις τιμές
                        const existingData = await fetchGroupData();
                        
                        // Συγχώνευσε τα δεδομένα: χρησιμοποίησε τις νέες τιμές αν υπάρχουν και δεν είναι κενά, αλλιώς κράτησε τις υπάρχουσες
                        const dataToSave = {
                            userName: (groupData.userName && groupData.userName.trim() !== '') ? groupData.userName : (existingData?.userName || ''),
                            nicknameUser: (groupData.nicknameUser && groupData.nicknameUser.trim() !== '') ? groupData.nicknameUser : (existingData?.nicknameUser || ''),
                            groupName: (groupData.groupName && groupData.groupName.trim() !== '') ? groupData.groupName : (existingData?.groupName || ''),
                            activeUsers: groupData.activeUsers !== undefined ? groupData.activeUsers : (existingData?.activeUsers || 10),
                            totalGroupExpenses: groupData.totalGroupExpenses !== undefined ? groupData.totalGroupExpenses : (existingData?.totalGroupExpenses || 0.00),
                            totalPaid: groupData.totalPaid !== undefined ? groupData.totalPaid : (existingData?.totalPaid || 0.00),
                            userExpenses: groupData.userExpenses !== undefined ? groupData.userExpenses : (existingData?.userExpenses || 0.00)
                        };
                        
                        // Αποθήκευσε μόνο αν έχει τουλάχιστον ένα field με τιμή (όχι κενό)
                        if (dataToSave.userName || dataToSave.nicknameUser || dataToSave.groupName) {
                            console.log('Auto-save: Saving groupData:', { 
                                userName: dataToSave.userName, 
                                nicknameUser: dataToSave.nicknameUser, 
                                groupName: dataToSave.groupName,
                                hasUserNameOrNickname,
                                hasGroupName
                            });
                            
                            const saveResult = await upsertGroupData(dataToSave);
                            if (saveResult) {
                                console.log('Auto-saved groupData successfully:', { userName: dataToSave.userName, nicknameUser: dataToSave.nicknameUser, groupName: dataToSave.groupName });
                            } else {
                                console.error('Auto-save: Failed to save groupData');
                            }
                            
                            // Ενημέρωσε το creator_name στα groups που έχει δημιουργήσει ο user
                            // Αλλά ΜΗΝ φορτώσεις ξανά τα groups - απλά ενημέρωσε το local state
                            const newUserName = dataToSave.nicknameUser || dataToSave.userName || '';
                            if (newUserName && newUserName.trim() !== '') {
                                await updateGroupsCreatorName(newUserName);
                                console.log('Auto-saved: Updated groups creator_name:', newUserName);
                                
                                // Ενημέρωσε μόνο το local state αντί να φορτώσεις ξανά από τη βάση
                                setGroups((prevGroups) => 
                                    prevGroups.map(group => ({
                                        ...group,
                                        createdBy: newUserName
                                    }))
                                );
                            }
                            
                            // Ενημέρωσε το group name και members στο groups table αν υπάρχει selectedGroup
                            if (selectedGroup && dataToSave.groupName) {
                                // Ελέγξε αν άλλαξε το groupName ή activeUsers
                                const nameChanged = selectedGroup.name !== dataToSave.groupName;
                                const membersChanged = selectedGroup.members !== dataToSave.activeUsers;
                                
                                if (nameChanged || membersChanged) {
                                    updateGroupNameAndMembers(selectedGroup.id, dataToSave.groupName, dataToSave.activeUsers).catch((error: unknown) => {
                                        console.error('Error updating group name and members in auto-save:', error);
                                    });
                                    
                                    // Ενημέρωσε το local state των groups
                                    setGroups((prevGroups) => 
                                        prevGroups.map(group => 
                                            group.id === selectedGroup.id 
                                                ? { ...group, name: dataToSave.groupName, members: dataToSave.activeUsers }
                                                : group
                                        )
                                    );
                                    
                                    // Ενημέρωσε το selectedGroup
                                    setSelectedGroup((prev) => 
                                        prev ? { ...prev, name: dataToSave.groupName, members: dataToSave.activeUsers } : null
                                    );
                                }
                            }
                        }
                    } catch (error) {
                        console.error('Error auto-saving groupData:', error);
                    }
                }
            };
            
            // Debounce για να μην κάνει πολλά requests - αυξήσαμε σε 1000ms για λιγότερα requests
            const timeoutId = setTimeout(saveGroupData, 1000);
            return () => clearTimeout(timeoutId);
        }
    }, [groupData, loading, selectedGroup]);

    // ========== UPDATE EXPENSES WHEN USERNAME/NICKNAME CHANGES ==========
    // Ενημέρωση όλων των expenses όταν αλλάζει το userName ή nicknameUser
    const prevUserNameRef = useRef<string>('');
    const prevNicknameUserRef = useRef<string>('');
    const isInitialLoadRef = useRef<boolean>(true);
    
    // Αρχικοποίηση των refs όταν τελειώνει το loading (πρώτη φόρτωση)
    useEffect(() => {
        if (!loading && isInitialLoadRef.current) {
            prevUserNameRef.current = groupData.userName;
            prevNicknameUserRef.current = groupData.nicknameUser;
            isInitialLoadRef.current = false;
        }
    }, [loading, groupData.userName, groupData.nicknameUser]);
    
    useEffect(() => {
        if (!loading && !isInitialLoadRef.current) {
            const updateExpenses = async () => {
                // Πάρε το νέο όνομα (προτεραιότητα στο nicknameUser)
                const newUserName = groupData.nicknameUser || groupData.userName || '';
                const prevUserName = prevUserNameRef.current;
                const prevNicknameUser = prevNicknameUserRef.current;
                
                // Έλεγξε αν άλλαξε το userName ή nicknameUser
                const userNameChanged = groupData.userName !== prevUserName;
                const nicknameUserChanged = groupData.nicknameUser !== prevNicknameUser;
                
                // Αν άλλαξε κάποιο από τα δύο και υπάρχει νέο όνομα
                if ((userNameChanged || nicknameUserChanged) && newUserName && newUserName.trim() !== '') {
                    // Αν το νέο όνομα είναι διαφορετικό από το προηγούμενο
                    const prevDisplayName = prevNicknameUser || prevUserName;
                    // Never rename expenses to a name someone else already uses in one of the groups
                    const clashId = newUserName !== prevDisplayName
                        ? await findNameClash(newUserName, groups.map(g => g.id))
                        : null;
                    if (clashId) {
                        console.warn('Skipping expense rename: name already used in group', clashId);
                    } else if (newUserName !== prevDisplayName) {
                        try {
                            console.log('Updating expenses and groups with new userName:', newUserName, '(previous:', prevDisplayName, ')');
                            
                            // Ενημέρωσε τα expenses στη βάση και το local state παράλληλα
                            const [updateExpensesResult] = await Promise.all([
                                updateExpensesUserName(newUserName),
                                // Ενημέρωσε το local state (expenses array) αμέσως
                                // Only the user's own expenses get the new name, not the other members'
                                Promise.resolve(setExpenses((prevExpenses) => 
                                    prevExpenses.map(exp =>
                                        isOwnExpense(exp, currentUserIdRef.current, prevDisplayName)
                                            ? { ...exp, userName: newUserName }
                                            : exp
                                    )
                                ))
                            ]);
                            
                            // Ενημέρωσε το creator_name στα groups που έχει δημιουργήσει ο user
                            // και το local state παράλληλα
                            await Promise.all([
                                updateGroupsCreatorName(newUserName),
                                // Ενημέρωσε το local state (groups array) αμέσως
                                Promise.resolve(setGroups((prevGroups) => 
                                    prevGroups.map(group => ({
                                        ...group,
                                        createdBy: newUserName
                                    }))
                                ))
                            ]);
                            
                            console.log('Successfully updated all expenses and groups with new userName');
                        } catch (error) {
                            console.error('Error updating expenses and groups userName:', error);
                        }
                    }
                }
                
                // Ενημέρωσε τα refs
                prevUserNameRef.current = groupData.userName;
                prevNicknameUserRef.current = groupData.nicknameUser;
            };
            
            // Debounce για να μην κάνει πολλά requests - αυξήσαμε σε 1500ms
            const timeoutId = setTimeout(updateExpenses, 1500);
            return () => clearTimeout(timeoutId);
        }
    }, [groupData.userName, groupData.nicknameUser, loading]);

    const addExpense = async (
        amount: string,
        description: string,
        category: string,
    ) => {
        const amountNumber = parseFloat(amount.replace(',', '.')) || 0;

        // Two people with the same name in a group would mix up who paid what
        const myName = (groupData.nicknameUser || groupData.userName || '').trim();
        if (selectedGroup && myName && (await findNameClash(myName, [selectedGroup.id]))) {
            throw new Error(`Someone in ${selectedGroup.name} is already called "${myName}". Change your nickname in Settings first.`);
        }

        const newExpense: Expense = {
            id: Date.now(), // Temporary ID
            amount: amount,
            description: description,
            category: category,
            userName: groupData.nicknameUser || groupData.userName || '',
            userId: currentUserIdRef.current || undefined,
            date: new Date(),
            groupId: selectedGroup?.id || undefined // Προσθήκη groupId αν υπάρχει επιλεγμένο group
        };

        // Προσθήκη στο local state (optimistic update)
        setExpenses((prev: Expense[]) => [newExpense, ...prev]);

        // Ενημέρωση groupData
        setGroupData((prev: GroupData) => ({
            ...prev,
            totalGroupExpenses: prev.totalGroupExpenses + amountNumber,
            userExpenses: prev.userExpenses + amountNumber
        }));

        // Αποθήκευση στο Supabase
        try {
            const dbId = await addExpenseToDB(newExpense);
            if (dbId) {
                // Ενημέρωσε το ID στο local state
                setExpenses((prev: Expense[]) => 
                    prev.map(exp => 
                        exp.id === newExpense.id ? { ...newExpense, id: dbId } : exp
                    )
                );
                
                // Αν υπάρχει επιλεγμένο group, φόρτωσε ξανά τα expenses του group
                // για να ενημερωθούν όλα τα expenses (από όλους τους users)
                // Αλλά κάντο σε background για να μην μπλοκάρει το UI
                if (selectedGroup) {
                    // Χρησιμοποίησε setTimeout για να μην μπλοκάρει το UI
                    setTimeout(async () => {
                        try {
                            const groupExpenses = await fetchExpensesByGroup(selectedGroup.id);
                            setExpenses(groupExpenses);
                            
                            // Υπολόγισε τα totals από όλα τα expenses του group
                            const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                                const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                                const currentUserName = groupData.nicknameUser || groupData.userName || '';
                                return {
                                    totalGroupExpenses: acc.totalGroupExpenses + amount,
                                    userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                                };
                            }, { totalGroupExpenses: 0, userExpenses: 0 });
                            
                            // Ενημέρωσε το groupData με τα σωστά totals
                            setGroupData((prev: GroupData) => ({
                                ...prev,
                                totalGroupExpenses: totals.totalGroupExpenses,
                                userExpenses: totals.userExpenses
                            }));
                        } catch (error) {
                            console.error('Error refreshing group expenses:', error);
                        }
                    }, 100);
                }
            };
        } catch (error) {
            console.error('Error saving expense:', error);
            // Rollback αν αποτύχει
            setExpenses((prev: Expense[]) => prev.filter(exp => exp.id !== newExpense.id));
            setGroupData((prev: GroupData) => ({
                ...prev,
                totalGroupExpenses: prev.totalGroupExpenses - amountNumber,
                userExpenses: prev.userExpenses - amountNumber
            }));
        };
    };

    const deleteExpense = async (id: number) => {
        const expense = expenses.find(exp => exp.id === id);
        if (!expense) return;

        const amountNumber = parseFloat(expense.amount.replace(',', '.')) || 0;

        // Optimistic update
        setExpenses((prev: Expense[]) => prev.filter(exp => exp.id !== id));
        setGroupData((prev: GroupData) => ({
            ...prev,
            totalGroupExpenses: Math.max(0, prev.totalGroupExpenses - amountNumber),
            userExpenses: Math.max(0, prev.userExpenses - amountNumber)
        }));

        // Delete από Supabase
        try {
            await deleteExpenseFromDB(id);
            
            // Αν υπάρχει επιλεγμένο group, φόρτωσε ξανά τα expenses για να ενημερωθούν τα totals
            // Αλλά κάντο σε background για να μην μπλοκάρει το UI
            if (selectedGroup) {
                // Χρησιμοποίησε setTimeout για να μην μπλοκάρει το UI
                setTimeout(async () => {
                    try {
                        const groupExpenses = await fetchExpensesByGroup(selectedGroup.id);
                        setExpenses(groupExpenses);
                        
                        // Υπολόγισε τα totals από όλα τα expenses του group
                        const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                            const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                            const currentUserName = groupData.nicknameUser || groupData.userName || '';
                            return {
                                totalGroupExpenses: acc.totalGroupExpenses + amount,
                                userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                            };
                        }, { totalGroupExpenses: 0, userExpenses: 0 });
                        
                        // Ενημέρωσε το groupData με τα σωστά totals
                        setGroupData((prev: GroupData) => ({
                            ...prev,
                            totalGroupExpenses: totals.totalGroupExpenses,
                            userExpenses: totals.userExpenses
                        }));
                    } catch (error) {
                        console.error('Error refreshing group expenses after delete:', error);
                    }
                }, 100);
            }
        } catch (error) {
            console.error('Error deleting expense:', error);
            // Rollback
            setExpenses((prev: Expense[]) => [...prev, expense]);
            setGroupData((prev: GroupData) => ({
                ...prev,
                totalGroupExpenses: prev.totalGroupExpenses + amountNumber,
                userExpenses: prev.userExpenses + amountNumber
            }));
        };
    };

    const clearExpenses = async () => {
        // Optimistic update
        setExpenses([]);
        setGroupData((prev: GroupData) => ({
            ...prev,
            totalGroupExpenses: 0.00,
            userExpenses: 0.00
        }));

        // Clear από Supabase
        try {
            await clearAllExpensesFromDB();
        } catch (error) {
            console.error('Error clearing expenses:', error);
        };
    };

    const checkExpense = async (id: number) => {
        const expense = expenses.find(exp => exp.id === id);
        if (!expense) return;

        const amountNumber = parseFloat(expense.amount.replace(',', '.')) || 0;

        // Update groupData
        setGroupData((prev: GroupData) => ({
            ...prev,
            totalPaid: prev.totalPaid + amountNumber,
            totalGroupExpenses: prev.totalGroupExpenses + amountNumber,
            userExpenses: prev.userExpenses + amountNumber
        }));

        // Delete expense
        await deleteExpense(id);
    };

    const updateGroupData = (data: Partial<GroupData>) => {
        setGroupData((prev: GroupData) => ({ ...prev, ...data }));
    };

    // Αποθήκευση αμέσως στη βάση (χωρίς debounce) - για όταν ο χρήστης πατήσει Save
    const saveGroupDataImmediately = async (dataToSave?: Partial<GroupData>) => {
        try {
            // Χρησιμοποίησε τα δεδομένα που πέρασε ο χρήστης, ή το τρέχον groupData
            const data = dataToSave || groupData;
            
            // Διάβασε πρώτα τα υπάρχοντα δεδομένα από τη βάση για να διατηρήσεις τις τιμές
            const existingData = await fetchGroupData();
            
            // Συγχώνευσε τα δεδομένα: χρησιμοποίησε τις νέες τιμές αν υπάρχουν, αλλιώς κράτησε τις υπάρχουσες
            const dataToSaveComplete = {
                userName: (data.userName && data.userName.trim() !== '') ? data.userName : (existingData?.userName || ''),
                nicknameUser: (data.nicknameUser && data.nicknameUser.trim() !== '') ? data.nicknameUser : (existingData?.nicknameUser || ''),
                groupName: (data.groupName && data.groupName.trim() !== '') ? data.groupName : (existingData?.groupName || ''),
                activeUsers: data.activeUsers !== undefined ? data.activeUsers : (existingData?.activeUsers || 10),
                totalGroupExpenses: data.totalGroupExpenses !== undefined ? data.totalGroupExpenses : (existingData?.totalGroupExpenses || 0.00),
                totalPaid: data.totalPaid !== undefined ? data.totalPaid : (existingData?.totalPaid || 0.00),
                userExpenses: data.userExpenses !== undefined ? data.userExpenses : (existingData?.userExpenses || 0.00)
            };
            
            // Αποθήκευσε μόνο αν έχει τουλάχιστον ένα field με τιμή
            if (dataToSaveComplete.userName || dataToSaveComplete.nicknameUser || dataToSaveComplete.groupName) {
                console.log('Immediately save: Saving groupData:', { 
                    userName: dataToSaveComplete.userName, 
                    nicknameUser: dataToSaveComplete.nicknameUser, 
                    groupName: dataToSaveComplete.groupName 
                });
                
                await upsertGroupData(dataToSaveComplete);
                console.log('Immediately saved groupData successfully:', { userName: dataToSaveComplete.userName, nicknameUser: dataToSaveComplete.nicknameUser, groupName: dataToSaveComplete.groupName });
                
                // Ενημέρωσε το creator_name στα groups που έχει δημιουργήσει ο user
                const newUserName = data.nicknameUser || data.userName || '';
                if (newUserName && newUserName.trim() !== '') {
                    await updateGroupsCreatorName(newUserName);
                    console.log('Immediately updated groups creator_name:', newUserName);
                    
                    // Ενημέρωσε μόνο το local state αντί να φορτώσεις ξανά από τη βάση
                    setGroups((prevGroups) => 
                        prevGroups.map(group => ({
                            ...group,
                            createdBy: newUserName
                        }))
                    );
                }
                
                // Ενημέρωσε το group name και members στο groups table αν υπάρχει selectedGroup
                if (selectedGroup && dataToSaveComplete.groupName) {
                    // Ελέγξε αν άλλαξε το groupName ή activeUsers
                    const nameChanged = selectedGroup.name !== dataToSaveComplete.groupName;
                    const membersChanged = selectedGroup.members !== dataToSaveComplete.activeUsers;
                    
                    if (nameChanged || membersChanged) {
                        await updateGroupNameAndMembers(selectedGroup.id, dataToSaveComplete.groupName, dataToSaveComplete.activeUsers);
                        console.log('Immediately updated group name and members in groups table');
                        
                        // Ενημέρωσε το local state των groups
                        setGroups((prevGroups) => 
                            prevGroups.map(group => 
                                group.id === selectedGroup.id 
                                    ? { ...group, name: dataToSaveComplete.groupName, members: dataToSaveComplete.activeUsers }
                                    : group
                            )
                        );
                        
                        // Ενημέρωσε το selectedGroup
                        setSelectedGroup((prev) => 
                            prev ? { ...prev, name: dataToSaveComplete.groupName, members: dataToSaveComplete.activeUsers } : null
                        );
                    }
                }
            }
        } catch (error) {
            console.error('Error immediately saving groupData:', error);
            throw error; // Re-throw για να το χειριστεί το handleSave
        }
    };

    // Προσθήκη resetAll function που τα καθαρίζει ΟΛΑ
    const resetAll = async () => {
        setExpenses([]);
        setGroupData({
            userName: '',
            nicknameUser: '',
            groupName: '',
            activeUsers: 10,
            totalGroupExpenses: 0.00,
            totalPaid: 0.00,
            userExpenses: 0.00
        });

        // Clear από Supabase
        await clearAllExpensesFromDB();
        await upsertGroupData({
            userName: '',
            nicknameUser: '',
            groupName: '',
            activeUsers: 10,
            totalGroupExpenses: 0.00,
            totalPaid: 0.00,
            userExpenses: 0.00
        });
    };

    // Function για settle balance - μεταφέρει userExpenses στο totalPaid και μηδενίζει όλα
    const settleBalance = async () => {
        const currentUserExpenses = groupData.userExpenses;
        
        setGroupData((prev: GroupData) => ({
            ...prev,
            totalPaid: prev.totalPaid + currentUserExpenses,
            totalGroupExpenses: 0.00,
            userExpenses: 0.00
        }));
        
        setExpenses([]);
        await clearAllExpensesFromDB();
    };

    /**
     * Join group με password
     */
    const joinGroupHandler = async (groupPassword: string): Promise<void> => {
        try {
            const joinedGroup = await joinGroupService(groupPassword);
            
            if (!joinedGroup) {
                // Error message έχει ήδη εμφανιστεί από το joinGroup
                return;
            }

            // Φόρτωσε ξανά τα groups για να ενημερωθεί η λίστα
            await loadGroups();

            // Επιλέξτε το joined group
            setSelectedGroup(joinedGroup);
            
            // ✅ Ενημέρωσε expenses που δεν έχουν group_id
            await updateExpensesGroupId(joinedGroup.id);
            
            // Φόρτωσε τα expenses του group (όλων των users)
            const groupExpenses = await fetchExpensesByGroup(joinedGroup.id);
            setExpenses(groupExpenses);

            // Πάρε το userName/nicknameUser από το τρέχον groupData (αν το έχει βάλει ο user)
            // Αν δεν υπάρχει, θα μείνει κενό και ο user θα πρέπει να το βάλει
            const currentUserName = groupData.nicknameUser || groupData.userName || '';

            // Υπολόγισε τα totals από τα expenses
            const totals = groupExpenses.reduce((acc: { totalGroupExpenses: number; userExpenses: number }, exp: Expense) => {
                const amount = parseFloat(exp.amount.replace(',', '.')) || 0;
                return {
                    totalGroupExpenses: acc.totalGroupExpenses + amount,
                    // Προσθέτει στο userExpenses μόνο αν το userName ταιριάζει
                    userExpenses: acc.userExpenses + (isOwnExpense(exp, currentUserIdRef.current, currentUserName) ? amount : 0)
                };
            }, { totalGroupExpenses: 0, userExpenses: 0 });

            // Ενημέρωσε το groupData με τα στοιχεία του joined group
            // Διατήρησε το userName/nicknameUser μόνο αν το έχει βάλει ο user (δηλαδή αν υπάρχει)
            // ΜΗΝ φορτώσεις userName/nicknameUser από το groupData του user1
            setGroupData((prev: GroupData) => ({
                userName: prev.userName || '', // Διατήρησε μόνο αν το έχει βάλει ο user
                nicknameUser: prev.nicknameUser || '', // Διατήρησε μόνο αν το έχει βάλει ο user
                groupName: joinedGroup.name,
                activeUsers: joinedGroup.members,
                totalGroupExpenses: totals.totalGroupExpenses,
                totalPaid: prev.totalPaid || 0.00,
                userExpenses: totals.userExpenses
            }));

        } catch (error) {
            console.error('Error in joinGroupHandler:', error);
            toast.error("Couldn't join the group", 'Please try again.');
        }
    };

    /**
     * Leave group handler
     */
    const leaveGroupHandler = async (groupId: string): Promise<void> => {
        try {
            // Βρες το όνομα του group πριν το αφήσεις (για το μήνυμα)
            const groupToLeave = groups.find(g => g.id === groupId);
            const groupName = groupToLeave?.name || 'the group';
            
            const success = await leaveGroupService(groupId);
            
            if (!success) {
                toast.error("Couldn't leave the group", 'Please try again.');
                return;
            }

            // Φόρτωσε ξανά τα groups για να ενημερωθεί η λίστα (το group δεν θα εμφανίζεται πια)
            console.log('leaveGroupHandler: Reloading groups after leave, groupId:', groupId);
            
            // Περίμενε λίγο για να ολοκληρωθεί το update στη βάση
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const updatedGroups = await fetchGroups();
            console.log('leaveGroupHandler: Updated groups count:', updatedGroups.length);
            console.log('leaveGroupHandler: Updated groups IDs:', updatedGroups.map(g => g.id));
            
            // Αν το group που αφήσαμε είναι ακόμα στη λίστα, αφαίρεσέ το manually
            const filteredGroups = updatedGroups.filter(g => g.id !== groupId);
            if (filteredGroups.length !== updatedGroups.length) {
                console.log('leaveGroupHandler: Group still in list after fetchGroups, removing manually');
                setGroups(filteredGroups);
            } else {
                console.log('leaveGroupHandler: Group successfully removed from list');
                setGroups(updatedGroups);
            }
            
            // Αν το group που αφήσαμε ήταν το selected, επιλέξτε το πιο πρόσφατο group
            if (selectedGroup?.id === groupId) {
                if (filteredGroups.length > 0) {
                    // Ταξινόμησε τα groups κατά created_at (πιο πρόσφατο πρώτο)
                    const sortedGroups = [...filteredGroups].sort((a, b) => {
                        const dateA = a.createdAt?.getTime() || 0;
                        const dateB = b.createdAt?.getTime() || 0;
                        return dateB - dateA; // Descending order
                    });
                    const mostRecentGroup = sortedGroups[0];
                    console.log('leaveGroupHandler: Auto-selecting most recent group after leave:', mostRecentGroup.name);
                    await selectGroup(mostRecentGroup.id);
                } else {
                    // Αν δεν υπάρχουν άλλα groups, καθάρισε το selectedGroup
                    setSelectedGroup(null);
                    setExpenses([]);
                    
                    // Ενημέρωσε το groupData να μην έχει groupName
                    setGroupData((prev: GroupData) => ({
                        ...prev,
                        groupName: '',
                        activeUsers: 10,
                        totalGroupExpenses: 0.00,
                        userExpenses: 0.00,
                    }));
                }
            }

            // Εμφάνισε επιβεβαιωτικό μήνυμα
            toast.success(`You left "${groupName}"`, 'Your expenses in it have been deleted.');
        } catch (error) {
            console.error('Error in leaveGroupHandler:', error);
            toast.error('Something went wrong while leaving the group', 'Please try again.');
        }
    };

    const value: AppContextType = {
        expenses,
        groupData,
        balance,
        userBalance,
        groups, 
        selectedGroup, 
        addExpense,
        deleteExpense,
        clearExpenses,
        checkExpense,
        updateGroupData,
        saveGroupDataImmediately,
        resetAll,
        settleBalance,
        createNewGroup, 
        selectGroup, 
        loadGroups,
        joinGroup: joinGroupHandler,
        leaveGroup: leaveGroupHandler,
        isDataLoading: loading || !hasSettled,
    };

    console.log('AppContext: Rendering children, loading =', loading);

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export default AppContextProvider;

export const useAppContext = () => {
    const context = useContext(AppContext);

    if (context === undefined) {
        throw new Error ('useAppContext must be used within AppContextProvider');
    };

    return context;
};

